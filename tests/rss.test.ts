import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseRssFeed } from '../src/services/rss.ts';
import type { NewsSource } from '../src/types.ts';

const source: NewsSource = {
  id: 'bbc-world',
  name: 'BBC World',
  category: 'world',
  type: 'rss',
  url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
  enabled: true,
  weight: 1.2
};

describe('parseRssFeed', () => {
  it('extracts normalized news items from RSS channel items', () => {
    const xml = `<?xml version="1.0"?>
      <rss><channel>
        <item>
          <title><![CDATA[AI chip demand lifts global markets]]></title>
          <link>https://example.com/markets?utm_source=rss</link>
          <description><![CDATA[<p>Stocks rose as chip demand increased.</p>]]></description>
          <pubDate>Thu, 28 May 2026 05:00:00 GMT</pubDate>
          <guid>market-1</guid>
        </item>
      </channel></rss>`;

    const items = parseRssFeed(xml, source);

    assert.equal(items.length, 1);
    assert.partialDeepStrictEqual(items[0], {
      id: 'bbc-world:market-1',
      sourceId: 'bbc-world',
      title: 'AI chip demand lifts global markets',
      url: 'https://example.com/markets',
      category: 'world',
      rawSummary: 'Stocks rose as chip demand increased.'
    });
    assert.equal(items[0].publishedAt, '2026-05-28T05:00:00.000Z');
  });

  it('decodes common XML entities in titles and summaries', () => {
    const xml = `<?xml version="1.0"?>
      <rss><channel>
        <item>
          <title>OpenAI employee&apos;s fund backs chip stock</title>
          <link>https://example.com/entity</link>
          <description>Markets aren&apos;t waiting &amp; analysts agree.</description>
          <pubDate>Thu, 28 May 2026 06:00:00 GMT</pubDate>
        </item>
      </channel></rss>`;

    const items = parseRssFeed(xml, source);

    assert.equal(items[0].title, "OpenAI employee's fund backs chip stock");
    assert.equal(items[0].rawSummary, "Markets aren't waiting & analysts agree.");
  });
});
