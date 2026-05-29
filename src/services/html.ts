import type { NewsItem, NewsSource } from '../types.ts';
import { canonicalizeUrl } from './news.ts';

export function parseHtmlNewsList(html: string, source: NewsSource): NewsItem[] {
  const articleBlocks = [...html.matchAll(/<article\b[\s\S]*?<\/article>/gi)].map((match) => match[0]);
  const blocks = articleBlocks.length > 0 ? articleBlocks : [...html.matchAll(/<a\b[\s\S]*?<\/a>/gi)].map((match) => match[0]);

  return blocks
    .map((block, index) => parseHtmlBlock(block, source, index))
    .filter((item): item is NewsItem => Boolean(item));
}

function parseHtmlBlock(block: string, source: NewsSource, index: number): NewsItem | null {
  const link = block.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
  if (!link) {
    return null;
  }

  const url = canonicalizeUrl(new URL(link[1], source.url).toString());
  const title = cleanText(link[2]);
  const rawSummary = cleanText(block.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '');
  const time = block.match(/<time\b[^>]*datetime=["']([^"']+)["'][^>]*>/i)?.[1];
  const publishedAt = normalizeDate(time);

  if (!title || !url) {
    return null;
  }

  return {
    id: `${source.id}:${slugId(url || `${title}-${index}`)}`,
    sourceId: source.id,
    title,
    url,
    publishedAt,
    category: source.category,
    rawSummary,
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

function cleanText(value: string): string {
  return decodeEntities(value.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'");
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
