import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../src/config/defaults.ts';
import { fetchLatestNews } from '../src/services/fetchNews.ts';
import type { NewsSource } from '../src/types.ts';

const okSource: NewsSource = {
  id: 'ok-feed',
  name: 'OK Feed',
  category: 'world',
  type: 'rss',
  url: 'https://example.com/ok.xml',
  enabled: true,
  weight: 1
};

const failedSource: NewsSource = {
  id: 'failed-feed',
  name: 'Failed Feed',
  category: 'technology',
  type: 'rss',
  url: 'https://example.com/fail.xml',
  enabled: true,
  weight: 1
};

describe('fetchLatestNews', () => {
  it('records per-source failures without blocking successful sources', async () => {
    const fetcher = async (url: RequestInfo | URL) => {
      if (String(url).includes('fail')) {
        return new Response('nope', { status: 503 });
      }

      return new Response(`<?xml version="1.0"?>
        <rss><channel><item>
          <title>Markets recover after AI rally</title>
          <link>https://example.com/market</link>
          <description>Global desks saw broad gains.</description>
          <pubDate>Thu, 28 May 2026 06:00:00 GMT</pubDate>
        </item></channel></rss>`);
    };

    const result = await fetchLatestNews(
      [],
      [okSource, failedSource],
      DEFAULT_SETTINGS,
      new Date('2026-05-28T08:00:00.000Z'),
      { fetcher }
    );

    assert.equal(result.items.length, 1);
    assert.equal(result.sources.find((source) => source.id === 'ok-feed')?.lastError, undefined);
    assert.equal(result.sources.find((source) => source.id === 'failed-feed')?.lastError, 'HTTP 503');
  });
});
