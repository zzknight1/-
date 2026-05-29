import type { NewsItem } from '../types.ts';
import { deduplicateNewsItems, trimNewsCache } from './news.ts';

const CACHE_POLICY = {
  maxAgeDays: 7,
  maxItems: 500
};

export function mergeFetchedNews(existing: NewsItem[], fetched: NewsItem[], now = new Date()): NewsItem[] {
  const existingFlags = new Map(
    existing.map((item) => [
      item.id,
      {
        isRead: item.isRead,
        isFavorite: item.isFavorite
      }
    ])
  );

  const merged = deduplicateNewsItems([...fetched, ...existing]).map((item) => {
    const flags = existingFlags.get(item.id);
    return flags ? { ...item, ...flags } : item;
  });

  return trimNewsCache(merged, now, CACHE_POLICY);
}

export function toggleFavorite(items: NewsItem[], id: string): NewsItem[] {
  return items.map((item) => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item));
}

export function markRead(items: NewsItem[], id: string): NewsItem[] {
  return items.map((item) => (item.id === id ? { ...item, isRead: true } : item));
}
