import { getSourceWeights } from '../config/defaults.ts';
import type { ExtensionSettings, NewsItem, NewsSource } from '../types.ts';
import { parseApiNewsList } from './apiSource.ts';
import { enrichNewsItems } from './enrichment.ts';
import { parseHtmlNewsList } from './html.ts';
import { computeHotScores } from './news.ts';
import { parseRssFeed } from './rss.ts';
import { mergeFetchedNews } from './state.ts';

export interface FetchResult {
  items: NewsItem[];
  sources: NewsSource[];
}

export interface FetchNewsOptions {
  fetcher?: typeof fetch;
  timeoutMs?: number;
}

export async function fetchLatestNews(
  existingItems: NewsItem[],
  sources: NewsSource[],
  settings: ExtensionSettings,
  now = new Date(),
  options: FetchNewsOptions = {}
): Promise<FetchResult> {
  const fetcher = options.fetcher ?? fetch;
  const results = await Promise.all(
    sources.map((source) => fetchSourceNews(source, now, fetcher, options.timeoutMs ?? 15_000))
  );
  const fetched = results.flatMap((result) => result.items);
  const updatedSources = results.map((result) => result.source);

  const scored = computeHotScores(fetched, getSourceWeights(sources), now);
  const enriched = await enrichNewsItems(scored, settings);
  const merged = mergeFetchedNews(existingItems, enriched, now);
  return { items: merged, sources: updatedSources };
}

async function fetchSourceNews(
  source: NewsSource,
  now: Date,
  fetcher: typeof fetch,
  timeoutMs: number
): Promise<{ source: NewsSource; items: NewsItem[] }> {
  if (!source.enabled) {
    return { source, items: [] };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetcher(source.url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const text = await response.text();
    const items =
      source.type === 'html'
        ? parseHtmlNewsList(text, source)
        : source.type === 'api'
          ? parseApiNewsList(JSON.parse(text), source)
          : parseRssFeed(text, source);

    return {
      source: { ...source, lastFetchedAt: now.toISOString(), lastError: undefined },
      items
    };
  } catch (error) {
    return {
      source: {
        ...source,
        lastError: error instanceof Error ? error.message : 'Unknown fetch error'
      },
      items: []
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
