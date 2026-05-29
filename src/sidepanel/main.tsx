import React from 'react';
import { createRoot } from 'react-dom/client';
import { CheckCircle2, ExternalLink, RefreshCw, Search, Settings, Star } from 'lucide-react';
import '../styles.css';
import { DEFAULT_CATEGORIES } from '../config/defaults.ts';
import type { NewsCategory, NewsItem } from '../types.ts';
import type { ExtensionState } from '../services/storage.ts';
import { getState, openOptionsPage, sendRuntimeMessage } from '../ui/api.ts';

type SortMode = 'hot' | 'latest';
type CategoryFilter = NewsCategory | 'all';

function App() {
  const [state, setState] = React.useState<ExtensionState | null>(null);
  const [category, setCategory] = React.useState<CategoryFilter>('all');
  const [sortMode, setSortMode] = React.useState<SortMode>('hot');
  const [query, setQuery] = React.useState('');
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    void loadState();
  }, []);

  async function loadState() {
    try {
      setState(await getState());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    }
  }

  async function refresh() {
    try {
      setError('');
      const next = await sendRuntimeMessage<ExtensionState>({ type: 'REFRESH_NEWS' });
      setState(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : '刷新失败');
    }
  }

  async function toggleFavorite(id: string) {
    setState(await sendRuntimeMessage<ExtensionState>({ type: 'TOGGLE_FAVORITE', id }));
  }

  async function markRead(id: string) {
    setState(await sendRuntimeMessage<ExtensionState>({ type: 'MARK_READ', id }));
  }

  const visibleItems = React.useMemo(() => {
    const items = state?.items ?? [];
    const normalizedQuery = query.trim().toLowerCase();
    return items
      .filter((item) => category === 'all' || item.category === category)
      .filter((item) => {
        if (!normalizedQuery) return true;
        return [item.title, item.zhTitle, item.rawSummary, item.zhSummary, item.tags.join(' ')]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);
      })
      .sort((left, right) => {
        if (sortMode === 'latest') {
          return new Date(right.publishedAt).getTime() - new Date(left.publishedAt).getTime();
        }
        return right.hotScore - left.hotScore;
      });
  }, [category, query, sortMode, state?.items]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <h1 className="brand-title">全球新闻雷达</h1>
          <div className="muted">{formatRefresh(state?.meta.lastRefreshAt, state?.meta.isRefreshing)}</div>
        </div>
        <div className="toolbar">
          <button className="icon-button" title="刷新" onClick={() => void refresh()}>
            <RefreshCw size={17} />
          </button>
          <button className="icon-button" title="设置" onClick={openOptionsPage}>
            <Settings size={17} />
          </button>
        </div>
      </header>

      <section className="filters">
        <label className="search-field">
          <Search size={16} />
          <input value={query} placeholder="搜索标题、摘要或标签" onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="tabs">
          <button className={`tab ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}>全部</button>
          {DEFAULT_CATEGORIES.map((entry) => (
            <button
              key={entry.id}
              className={`tab ${category === entry.id ? 'active' : ''}`}
              onClick={() => setCategory(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <div className="segmented">
          <button className={`segment ${sortMode === 'hot' ? 'active' : ''}`} onClick={() => setSortMode('hot')}>热度</button>
          <button className={`segment ${sortMode === 'latest' ? 'active' : ''}`} onClick={() => setSortMode('latest')}>最新</button>
        </div>
      </section>

      {(error || state?.meta.lastError) && <div className="status-line">{error || state?.meta.lastError}</div>}

      <section className="news-list">
        {visibleItems.length === 0 ? (
          <div className="empty-state">还没有新闻。点击刷新开始抓取精选来源。</div>
        ) : (
          visibleItems.map((item) => (
            <NewsCard key={item.id} item={item} onFavorite={toggleFavorite} onRead={markRead} />
          ))
        )}
      </section>
    </main>
  );
}

function NewsCard({ item, onFavorite, onRead }: { item: NewsItem; onFavorite: (id: string) => Promise<void>; onRead: (id: string) => Promise<void> }) {
  return (
    <article className={`news-card ${item.isRead ? 'read' : ''}`}>
      <div className="news-title-row">
        <h2 className="news-title">{item.zhTitle || item.title}</h2>
        <button className="icon-button" title={item.isFavorite ? '取消收藏' : '收藏'} onClick={() => void onFavorite(item.id)}>
          <Star size={16} fill={item.isFavorite ? '#1769aa' : 'none'} />
        </button>
      </div>
      <p className="news-summary">{item.zhSummary || item.rawSummary || item.title}</p>
      <div className="meta-row">
        <span className="badge">热度 {Math.round(item.hotScore)}</span>
        <span>{new Date(item.publishedAt).toLocaleString('zh-CN')}</span>
        {item.tags.slice(0, 3).map((tag) => <span key={tag}>#{tag}</span>)}
      </div>
      <div className="toolbar">
        <a className="ghost-button" href={item.url} target="_blank" rel="noreferrer" onClick={() => void onRead(item.id)}>
          <ExternalLink size={15} /> 原文
        </a>
        {!item.isRead && (
          <button className="ghost-button" onClick={() => void onRead(item.id)}>
            <CheckCircle2 size={15} /> 已读
          </button>
        )}
      </div>
    </article>
  );
}

function formatRefresh(lastRefreshAt?: string, isRefreshing?: boolean): string {
  if (isRefreshing) return '正在刷新';
  if (!lastRefreshAt) return '尚未刷新';
  return `上次刷新 ${new Date(lastRefreshAt).toLocaleString('zh-CN')}`;
}

createRoot(document.getElementById('root')!).render(<App />);
