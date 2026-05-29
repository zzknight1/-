import type { CachePolicy, NewsItem } from '../types.ts';

const TRACKING_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'];

export function canonicalizeUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    TRACKING_PARAMS.forEach((param) => parsed.searchParams.delete(param));
    parsed.hash = '';
    const serialized = parsed.toString();
    return serialized.endsWith('/') ? serialized.slice(0, -1) : serialized;
  } catch {
    return url.trim();
  }
}

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function deduplicateNewsItems(items: NewsItem[]): NewsItem[] {
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const result: NewsItem[] = [];

  for (const item of items) {
    const canonicalUrl = canonicalizeUrl(item.url);
    const normalizedTitle = normalizeTitle(item.title);

    if (seenUrls.has(canonicalUrl) || seenTitles.has(normalizedTitle)) {
      continue;
    }

    seenUrls.add(canonicalUrl);
    seenTitles.add(normalizedTitle);
    result.push({ ...item, url: canonicalUrl });
  }

  return result;
}

export function computeHotScores(
  items: NewsItem[],
  sourceWeights: Record<string, number>,
  now = new Date()
): NewsItem[] {
  const titleCounts = items.reduce<Record<string, number>>((counts, item) => {
    const key = normalizeTitle(item.title);
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {});

  return items
    .map((item) => {
      const ageHours = Math.max(0, (now.getTime() - new Date(item.publishedAt).getTime()) / 3_600_000);
      const freshness = Math.max(0, 1 - ageHours / (7 * 24));
      const repeatCount = titleCounts[normalizeTitle(item.title)] ?? 1;
      const sourceWeight = sourceWeights[item.sourceId] ?? 1;
      const importance = Math.min(1, Math.max(0, item.importance ?? 0.5));
      const hotScore = Math.round(
        (freshness * 45 + Math.log2(repeatCount + 1) * 25 + sourceWeight * 18 + importance * 12) * 100
      ) / 100;

      return { ...item, hotScore };
    })
    .sort((left, right) => right.hotScore - left.hotScore);
}

export function trimNewsCache(items: NewsItem[], now: Date, policy: CachePolicy): NewsItem[] {
  const maxAgeMs = policy.maxAgeDays * 24 * 60 * 60 * 1000;
  const sorted = [...items].sort(
    (left, right) => new Date(right.publishedAt).getTime() - new Date(left.publishedAt).getTime()
  );
  const eligible = sorted.filter((item) => now.getTime() - new Date(item.publishedAt).getTime() <= maxAgeMs);
  const recent = eligible.slice(0, policy.maxItems);
  const recentIds = new Set(recent.map((item) => item.id));
  const savedFavorites = sorted.filter((item) => item.isFavorite && !recentIds.has(item.id));

  return [...recent, ...savedFavorites];
}
