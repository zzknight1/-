import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHotScores,
  deduplicateNewsItems,
  trimNewsCache
} from '../src/services/news.ts';
import type { NewsItem } from '../src/types.ts';

const now = new Date('2026-05-28T08:00:00.000Z').toISOString();

function item(overrides: Partial<NewsItem>): NewsItem {
  return {
    id: 'id',
    sourceId: 'source',
    title: 'Untitled',
    url: 'https://example.com/story',
    publishedAt: now,
    category: 'world',
    tags: [],
    hotScore: 0,
    isRead: false,
    isFavorite: false,
    ...overrides
  };
}

describe('news item utilities', () => {
  it('deduplicates items by canonical URL and similar normalized titles', () => {
    const items = [
      item({ id: 'a', url: 'https://example.com/story?utm_source=rss', title: 'AI Markets Rally' }),
      item({ id: 'b', url: 'https://example.com/story', title: 'AI markets rally' }),
      item({ id: 'c', url: 'https://example.com/other', title: 'Quantum sensor breakthrough' })
    ];

    const result = deduplicateNewsItems(items);

    assert.deepEqual(result.map((entry) => entry.id), ['a', 'c']);
  });

  it('assigns higher heat to fresh repeated stories from weighted sources', () => {
    const scored = computeHotScores(
      [
        item({ id: 'fresh-a', sourceId: 'bbc-world', title: 'Global markets rally on AI chips', publishedAt: '2026-05-28T07:30:00.000Z' }),
        item({ id: 'fresh-b', sourceId: 'guardian-tech', title: 'Global markets rally on AI chips', publishedAt: '2026-05-28T07:20:00.000Z' }),
        item({ id: 'old', sourceId: 'hn', title: 'Old compiler release', publishedAt: '2026-05-21T07:30:00.000Z' })
      ],
      { 'bbc-world': 1.2, 'guardian-tech': 1.1, hn: 0.8 },
      new Date(now)
    );

    const fresh = scored.find((entry) => entry.id === 'fresh-a');
    const old = scored.find((entry) => entry.id === 'old');
    assert.ok((fresh?.hotScore ?? 0) > (old?.hotScore ?? 0));
  });

  it('trims cached news to age and count limits without dropping favorites', () => {
    const items = [
      item({ id: 'favorite-old', isFavorite: true, publishedAt: '2026-05-01T00:00:00.000Z' }),
      item({ id: 'too-old', publishedAt: '2026-05-01T00:00:00.000Z' }),
      item({ id: 'fresh-1', publishedAt: '2026-05-28T07:00:00.000Z' }),
      item({ id: 'fresh-2', publishedAt: '2026-05-28T06:00:00.000Z' })
    ];

    const trimmed = trimNewsCache(items, new Date(now), { maxAgeDays: 7, maxItems: 2 });

    assert.deepEqual(trimmed.map((entry) => entry.id), ['fresh-1', 'fresh-2', 'favorite-old']);
  });
});
