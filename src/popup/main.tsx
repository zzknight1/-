import React from 'react';
import { createRoot } from 'react-dom/client';
import { PanelRightOpen, RefreshCw, Settings } from 'lucide-react';
import '../styles.css';
import type { ExtensionState } from '../services/storage.ts';
import { getState, openOptionsPage, sendRuntimeMessage } from '../ui/api.ts';

function App() {
  const [state, setState] = React.useState<ExtensionState | null>(null);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    void getState().then(setState).catch((err) => setError(err instanceof Error ? err.message : '加载失败'));
  }, []);

  async function refresh() {
    try {
      setState(await sendRuntimeMessage<ExtensionState>({ type: 'REFRESH_NEWS' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : '刷新失败');
    }
  }

  async function openPanel() {
    await sendRuntimeMessage({ type: 'OPEN_SIDE_PANEL' });
    window.close();
  }

  return (
    <main className="popup-root">
      <header className="topbar">
        <div>
          <h1 className="brand-title">全球新闻雷达</h1>
          <div className="muted">{state?.meta.isRefreshing ? '正在刷新' : `${state?.items.length ?? 0} 条新闻`}</div>
        </div>
      </header>
      {error && <div className="status-line">{error}</div>}
      <div className="news-list">
        <button className="primary-button" onClick={() => void openPanel()}>
          <PanelRightOpen size={16} /> 打开侧边栏
        </button>
        <button className="ghost-button" onClick={() => void refresh()}>
          <RefreshCw size={16} /> 立即刷新
        </button>
        <button className="ghost-button" onClick={openOptionsPage}>
          <Settings size={16} /> 设置
        </button>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
