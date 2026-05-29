import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseApiNewsList } from '../src/services/apiSource.ts';
import type { NewsSource } from '../src/types.ts';

const source: NewsSource = {
  id: 'api-demo',
  name: 'API Demo',
  category: 'finance',
  type: 'api',
  url: 'https://example.com/api/news',
  enabled: true,
  weight: 1
};

describe('parseApiNewsList', () => {
  it('maps common article JSON fields into news items', () => {
    const items = parseApiNewsList(
      {
        articles: [
          {
            title: 'Central banks signal slower cuts',
            url: 'https://example.com/banks?utm_campaign=x',
            description: 'Markets adjusted after the latest policy comments.',
            publishedAt: '2026-05-28T03:30:00.000Z'
          }
        ]
      },
      source
    );

    assert.equal(items.length, 1);
    assert.partialDeepStrictEqual(items[0], {
      id: 'api-demo:example-com-banks',
      title: 'Central banks signal slower cuts',
      url: 'https://example.com/banks',
      rawSummary: 'Markets adjusted after the latest policy comments.',
      category: 'finance'
    });
  });
});
