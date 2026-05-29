import { DEFAULT_SETTINGS } from '../config/defaults.ts';
import { fetchLatestNews } from '../services/fetchNews.ts';
import {
  ensureInitialState,
  getExtensionState,
  saveItems,
  saveMeta,
  saveSettings,
  saveSources
} from '../services/storage.ts';
import { markRead, toggleFavorite } from '../services/state.ts';
import type { RuntimeMessage } from './messages.ts';

const REFRESH_ALARM = 'refresh-news';

chrome.runtime.onInstalled.addListener(async () => {
  await ensureInitialState();
  await configureAlarm();
});

chrome.runtime.onStartup.addListener(async () => {
  await ensureInitialState();
  await configureAlarm();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === REFRESH_ALARM) {
    void refreshNews(true);
  }
});

chrome.runtime.onMessage.addListener((message: RuntimeMessage, sender, sendResponse) => {
  void handleMessage(message, sender)
    .then((result) => sendResponse({ ok: true, result }))
    .catch((error) => sendResponse({ ok: false, error: error instanceof Error ? error.message : String(error) }));
  return true;
});

async function handleMessage(message: RuntimeMessage, sender: chrome.runtime.MessageSender): Promise<unknown> {
  switch (message.type) {
    case 'GET_STATE':
      return getExtensionState();
    case 'REFRESH_NEWS':
      return refreshNews(false);
    case 'TOGGLE_FAVORITE': {
      const state = await getExtensionState();
      const items = toggleFavorite(state.items, message.id);
      await saveItems(items);
      return getExtensionState();
    }
    case 'MARK_READ': {
      const state = await getExtensionState();
      const items = markRead(state.items, message.id);
      await saveItems(items);
      return getExtensionState();
    }
    case 'SAVE_SETTINGS':
      await saveSettings(message.settings);
      await configureAlarm();
      return getExtensionState();
    case 'SAVE_SOURCES':
      await saveSources(message.sources);
      return getExtensionState();
    case 'OPEN_SIDE_PANEL':
      await openSidePanel(sender);
      return getExtensionState();
    default:
      throw new Error('Unsupported runtime message');
  }
}

async function refreshNews(allowNotification: boolean) {
  const state = await getExtensionState();
  await saveMeta({ ...state.meta, isRefreshing: true, lastError: undefined });

  try {
    const result = await fetchLatestNews(state.items, state.sources, state.settings);
    await saveItems(result.items);
    await saveSources(result.sources);
    await saveMeta({ isRefreshing: false, lastRefreshAt: new Date().toISOString() });
    if (allowNotification) {
      await notifyForHotNews(state.items, result.items);
    }
    return getExtensionState();
  } catch (error) {
    const lastError = error instanceof Error ? error.message : 'Refresh failed';
    await saveMeta({ isRefreshing: false, lastError });
    throw error;
  }
}

async function configureAlarm(): Promise<void> {
  const state = await getExtensionState().catch(() => ({ settings: DEFAULT_SETTINGS }));
  await chrome.alarms.clear(REFRESH_ALARM);
  await chrome.alarms.create(REFRESH_ALARM, {
    periodInMinutes: state.settings.refreshIntervalMinutes
  });
}

async function notifyForHotNews(previousItems: Awaited<ReturnType<typeof getExtensionState>>['items'], nextItems: Awaited<ReturnType<typeof getExtensionState>>['items']) {
  const state = await getExtensionState();
  if (!state.settings.notificationsEnabled) {
    return;
  }

  const previousIds = new Set(previousItems.map((item) => item.id));
  const hotItem = nextItems.find((item) => !previousIds.has(item.id) && item.hotScore >= state.settings.notificationThreshold);
  if (!hotItem) {
    return;
  }

  await chrome.notifications.create(`hot-news-${hotItem.id}`, {
    type: 'basic',
    iconUrl: chrome.runtime.getURL('icons/radar.svg'),
    title: hotItem.zhTitle ?? hotItem.title,
    message: hotItem.zhSummary ?? hotItem.rawSummary ?? hotItem.url
  });
}

async function openSidePanel(sender: chrome.runtime.MessageSender): Promise<void> {
  const windowId = sender.tab?.windowId ?? (await chrome.windows.getCurrent()).id;
  if (windowId !== undefined) {
    await chrome.sidePanel.open({ windowId });
  }
}
