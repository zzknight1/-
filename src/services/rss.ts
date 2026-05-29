import type { NewsItem, NewsSource } from '../types.ts';
import { canonicalizeUrl } from './news.ts';

export function parseRssFeed(xml: string, source: NewsSource): NewsItem[] {
  const blocks = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map((match) => match[0]);

  return blocks
    .map((block) => parseItemBlock(block, source))
    .filter((item): item is NewsItem => Boolean(item));
}

function parseItemBlock(block: string, source: NewsSource): NewsItem | null {
  const title = cleanText(readTag(block, ['title']));
  const url = canonicalizeUrl(readLink(block));
  const publishedAt = normalizeDate(readTag(block, ['pubDate', 'published', 'updated', 'dc:date']));
  const rawSummary = cleanText(readTag(block, ['description', 'summary', 'content:encoded']));
  const guid = cleanText(readTag(block, ['guid', 'id'])) || url || title;

  if (!title || !url) {
    return null;
  }

  return {
    id: `${source.id}:${slugId(guid)}`,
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

function readTag(block: string, names: string[]): string {
  for (const name of names) {
    const escaped = name.replace(':', '\\:');
    const pattern = new RegExp(`<${escaped}\\b[^>]*>([\\s\\S]*?)<\\/${escaped}>`, 'i');
    const match = block.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }
  return '';
}

function readLink(block: string): string {
  const rssLink = readTag(block, ['link']);
  if (rssLink) {
    return cleanText(rssLink);
  }

  const atomHref = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*>/i);
  return atomHref?.[1] ?? '';
}

function normalizeDate(value: string): string {
  const timestamp = Date.parse(cleanText(value));
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : new Date().toISOString();
}

function cleanText(value: string): string {
  return decodeEntities(stripCdata(value).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripCdata(value: string): string {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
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
