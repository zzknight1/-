import { DEFAULT_SETTINGS, DEFAULT_SOURCES } from '../config/defaults.ts';
import type { ExtensionSettings, NewsItem, NewsSource, ProviderConfig } from '../types.ts';

export interface ExtensionMeta {
  isRefreshing: boolean;
  lastRefreshAt?: string;
  lastError?: string;
  lastNotificationId?: string;
}

export interface ExtensionState {
  settings: ExtensionSettings;
  sources: NewsSource[];
  items: NewsItem[];
  meta: ExtensionMeta;
}

const STORAGE_KEYS = {
  settings: 'settings',
  sources: 'sources',
  items: 'items',
  meta: 'meta'
} as const;

const DEFAULT_META: ExtensionMeta = {
  isRefreshing: false
};

type StoredSettings = Partial<Omit<ExtensionSettings, 'providers'>> & {
  providers?: Partial<ProviderConfig>;
};

export function mergeSettings(stored?: StoredSettings): ExtensionSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...(stored ?? {}),
    providers: {
      ...DEFAULT_SETTINGS.providers,
      ...(stored?.providers ?? {})
    }
  };
}

export async function getExtensionState(): Promise<ExtensionState> {
  const stored = await chrome.storage.local.get(Object.values(STORAGE_KEYS));
  return {
    settings: mergeSettings(stored[STORAGE_KEYS.settings]),
    sources: stored[STORAGE_KEYS.sources] ?? DEFAULT_SOURCES,
    items: stored[STORAGE_KEYS.items] ?? [],
    meta: { ...DEFAULT_META, ...(stored[STORAGE_KEYS.meta] ?? {}) }
  };
}

export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.settings]: settings });
}

export async function saveSources(sources: NewsSource[]): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.sources]: sources });
}

export async function saveItems(items: NewsItem[]): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.items]: items });
}

export async function saveMeta(meta: ExtensionMeta): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.meta]: meta });
}

export async function ensureInitialState(): Promise<void> {
  const stored = await chrome.storage.local.get(Object.values(STORAGE_KEYS));
  await chrome.storage.local.set({
    [STORAGE_KEYS.settings]: stored[STORAGE_KEYS.settings] ?? DEFAULT_SETTINGS,
    [STORAGE_KEYS.sources]: stored[STORAGE_KEYS.sources] ?? DEFAULT_SOURCES,
    [STORAGE_KEYS.items]: stored[STORAGE_KEYS.items] ?? [],
    [STORAGE_KEYS.meta]: stored[STORAGE_KEYS.meta] ?? DEFAULT_META
  });
}
