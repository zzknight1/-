import React from 'react';
import { createRoot } from 'react-dom/client';
import { Plus, Save } from 'lucide-react';
import '../styles.css';
import { DEFAULT_CATEGORIES } from '../config/defaults.ts';
import type { ExtensionSettings, NewsCategory, NewsSource, NewsSourceType } from '../types.ts';
import type { ExtensionState } from '../services/storage.ts';
import { getState, sendRuntimeMessage } from '../ui/api.ts';

const emptySource = {
  name: '',
  url: '',
  category: 'technology' as NewsCategory,
  type: 'rss' as NewsSourceType
};

function App() {
  const [state, setState] = React.useState<ExtensionState | null>(null);
  const [draftSource, setDraftSource] = React.useState(emptySource);
  const [status, setStatus] = React.useState('');

  React.useEffect(() => {
    void getState().then(setState);
  }, []);

  if (!state) {
    return <main className="settings-layout">加载中</main>;
  }
  const currentState = state;

  async function saveSettings(settings: ExtensionSettings) {
    const next = await sendRuntimeMessage<ExtensionState>({ type: 'SAVE_SETTINGS', settings });
    setState(next);
    setStatus('设置已保存');
  }

  async function saveSources(sources: NewsSource[]) {
    const next = await sendRuntimeMessage<ExtensionState>({ type: 'SAVE_SOURCES', sources });
    setState(next);
    setStatus('新闻源已保存');
  }

  function updateSettings(patch: Partial<ExtensionSettings>) {
    setState({ ...currentState, settings: { ...currentState.settings, ...patch } });
  }

  function updateProvider(patch: Partial<ExtensionSettings['providers']>) {
    updateSettings({ providers: { ...currentState.settings.providers, ...patch } });
  }

  async function addSource() {
    if (!draftSource.name.trim() || !draftSource.url.trim()) return;
    const granted = await requestSourcePermission(draftSource.url.trim());
    if (!granted) {
      setStatus('未授予该来源的访问权限');
      return;
    }
    const source: NewsSource = {
      id: `custom-${Date.now()}`,
      name: draftSource.name.trim(),
      url: draftSource.url.trim(),
      category: draftSource.category,
      type: draftSource.type,
      enabled: true,
      parserId: draftSource.type === 'html' ? 'basic-list' : undefined,
      weight: 0.8
    };
    await saveSources([...currentState.sources, source]);
    setDraftSource(emptySource);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <h1 className="brand-title">全球新闻雷达设置</h1>
        <button className="primary-button" onClick={() => void saveSettings(state.settings)}>
          <Save size={16} /> 保存设置
        </button>
      </header>
      {status && <div className="status-line">{status}</div>}
      <div className="settings-layout">
        <section className="section">
          <h2>刷新与通知</h2>
          <div className="form-grid">
            <label className="field">
              <span>刷新间隔（分钟）</span>
              <input
                type="number"
                min={15}
                value={currentState.settings.refreshIntervalMinutes}
                onChange={(event) => updateSettings({ refreshIntervalMinutes: Number(event.target.value) })}
              />
            </label>
            <label className="field">
              <span>通知阈值</span>
              <input
                type="number"
                min={0}
                max={100}
                value={currentState.settings.notificationThreshold}
                onChange={(event) => updateSettings({ notificationThreshold: Number(event.target.value) })}
              />
            </label>
            <label className="field">
              <span>浏览器通知</span>
              <select
                value={currentState.settings.notificationsEnabled ? 'on' : 'off'}
                onChange={(event) => updateSettings({ notificationsEnabled: event.target.value === 'on' })}
              >
                <option value="on">开启</option>
                <option value="off">关闭</option>
              </select>
            </label>
          </div>
        </section>

        <section className="section">
          <h2>摘要服务</h2>
          <div className="form-grid">
            <label className="field">
              <span>OpenAI API Key</span>
              <input
                type="password"
                value={currentState.settings.providers.openaiApiKey}
                onChange={(event) => updateProvider({ openaiApiKey: event.target.value, openaiEnabled: Boolean(event.target.value) })}
              />
            </label>
            <label className="field">
              <span>OpenAI 模型</span>
              <input
                value={currentState.settings.providers.openaiModel}
                onChange={(event) => updateProvider({ openaiModel: event.target.value })}
              />
            </label>
            <label className="field">
              <span>DeepL API Key</span>
              <input
                type="password"
                value={currentState.settings.providers.deeplApiKey}
                onChange={(event) => updateProvider({ deeplApiKey: event.target.value, deeplEnabled: Boolean(event.target.value) })}
              />
            </label>
            <label className="field">
              <span>DeepL 端点</span>
              <select
                value={currentState.settings.providers.deeplUseProEndpoint ? 'pro' : 'free'}
                onChange={(event) => updateProvider({ deeplUseProEndpoint: event.target.value === 'pro' })}
              >
                <option value="free">Free API</option>
                <option value="pro">Pro API</option>
              </select>
            </label>
          </div>
        </section>

        <section className="section">
          <h2>新闻源</h2>
          <div className="form-grid">
            <label className="field">
              <span>名称</span>
              <input value={draftSource.name} onChange={(event) => setDraftSource({ ...draftSource, name: event.target.value })} />
            </label>
            <label className="field">
              <span>URL</span>
              <input value={draftSource.url} onChange={(event) => setDraftSource({ ...draftSource, url: event.target.value })} />
            </label>
            <label className="field">
              <span>栏目</span>
              <select value={draftSource.category} onChange={(event) => setDraftSource({ ...draftSource, category: event.target.value as NewsCategory })}>
                {DEFAULT_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
              </select>
            </label>
            <label className="field">
              <span>类型</span>
              <select value={draftSource.type} onChange={(event) => setDraftSource({ ...draftSource, type: event.target.value as NewsSourceType })}>
                <option value="rss">RSS</option>
                <option value="html">HTML</option>
              </select>
            </label>
          </div>
          <button className="ghost-button" onClick={() => void addSource()}>
            <Plus size={16} /> 添加来源
          </button>
          <div>
            {currentState.sources.map((source) => (
              <div className="source-row" key={source.id}>
                <div>
                  <strong>{source.name}</strong>
                  <div className="muted">{source.url}</div>
                  {source.lastError && <div className="muted">错误：{source.lastError}</div>}
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={source.enabled}
                    onChange={(event) =>
                      void saveSources(currentState.sources.map((entry) => entry.id === source.id ? { ...entry, enabled: event.target.checked } : entry))
                    }
                  /> 启用
                </label>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);

async function requestSourcePermission(rawUrl: string): Promise<boolean> {
  try {
    const origin = new URL(rawUrl).origin;
    return chrome.permissions.request({ origins: [`${origin}/*`] });
  } catch {
    return false;
  }
}
