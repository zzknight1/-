import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mergeFetchedNews, toggleFavorite, markRead } from '../src/services/state.ts';
import type { NewsItem } from '../src/types.ts';

function item(overrides: Partial<NewsItem>): NewsItem {
  return {
    id: 'id',
    sourceId: 'source',
    title: 'Title',
    url: 'https://example.com/story',
    publishedAt: '2026-05-28T08:00:00.000Z',
    category: 'world',
    tags: [],
    hotScore: 0,
    isRead: false,
    isFavorite: false,
    ...overrides
  };
}

describe('state helpers', () => {
  it('preserves read and favorite flags when refreshed items reappear', () => {
    const existing = [item({ id: 'story-1', isRead: true, isFavorite: true })];
    const fetched = [item({ id: 'story-1', title: 'Updated title' }), item({ id: 'story-2' })];

    const merged = mergeFetchedNews(existing, fetched, new Date('2026-05-28T09:00:00.000Z'));

    assert.equal(merged.find((entry) => entry.id === 'story-1')?.isRead, true);
    assert.equal(merged.find((entry) => entry.id === 'story-1')?.isFavorite, true);
    assert.equal(merged.find((entry) => entry.id === 'story-1')?.title, 'Updated title');
  });

  it('toggles favorites and marks items read immutably', () => {
    const items = [item({ id: 'story-1' })];

    assert.equal(toggleFavorite(items, 'story-1')[0].isFavorite, true);
    assert.equal(markRead(items, 'story-1')[0].isRead, true);
    assert.equal(items[0].isFavorite, false);
    assert.equal(items[0].isRead, false);
  });
});
