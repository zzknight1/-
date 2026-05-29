import type { NewsItem, NewsSource } from '../types.ts';
import { canonicalizeUrl } from './news.ts';

interface ApiArticle {
  id?: string;
  guid?: string;
  title?: string;
  url?: string;
  link?: string;
  description?: string;
  summary?: string;
  publishedAt?: string;
  published_at?: string;
  pubDate?: string;
}

export function parseApiNewsList(payload: unknown, source: NewsSource): NewsItem[] {
  const articles = extractArticles(payload);

  return articles
    .map((article) => parseArticle(article, source))
    .filter((item): item is NewsItem => Boolean(item));
}

function extractArticles(payload: unknown): ApiArticle[] {
  if (Array.isArray(payload)) {
    return payload as ApiArticle[];
  }

  if (typeof payload === 'object' && payload !== null) {
    const object = payload as Record<string, unknown>;
    for (const key of ['articles', 'items', 'results', 'data']) {
      if (Array.isArray(object[key])) {
        return object[key] as ApiArticle[];
      }
    }
  }

  return [];
}

function parseArticle(article: ApiArticle, source: NewsSource): NewsItem | null {
  const title = article.title?.trim();
  const rawUrl = article.url ?? article.link;

  if (!title || !rawUrl) {
    return null;
  }

  const url = canonicalizeUrl(rawUrl);
  const idSource = article.id ?? article.guid ?? url;
  const publishedAt = normalizeDate(article.publishedAt ?? article.published_at ?? article.pubDate);

  return {
    id: `${source.id}:${slugId(idSource)}`,
    sourceId: source.id,
    title,
    url,
    publishedAt,
    category: source.category,
    rawSummary: article.description ?? article.summary ?? '',
    tags: [],
    hotScore: 0,
    isRead: false,
    isFavorite: false
  };
}

function normalizeDate(value?: string): string {
  const timestamp = value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : new Date().toISOString();
}

function slugId(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}
