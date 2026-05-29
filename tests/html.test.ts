import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseHtmlNewsList } from '../src/services/html.ts';
import type { NewsSource } from '../src/types.ts';

const source: NewsSource = {
  id: 'custom-html',
  name: 'Custom HTML',
  category: 'technology',
  type: 'html',
  url: 'https://example.com/news',
  enabled: true,
  parserId: 'basic-list',
  weight: 0.8
};

describe('parseHtmlNewsList', () => {
  it('extracts linked stories from simple article markup', () => {
    const html = `
      <main>
        <article>
          <a href="/ai-chip">AI chip startup raises new funding</a>
          <p>Investors continue backing infrastructure companies.</p>
          <time datetime="2026-05-28T04:00:00.000Z"></time>
        </article>
      </main>`;

    const items = parseHtmlNewsList(html, source);

    assert.equal(items.length, 1);
    assert.partialDeepStrictEqual(items[0], {
      sourceId: 'custom-html',
      title: 'AI chip startup raises new funding',
      url: 'https://example.com/ai-chip',
      rawSummary: 'Investors continue backing infrastructure companies.',
      category: 'technology'
    });
    assert.equal(items[0].publishedAt, '2026-05-28T04:00:00.000Z');
  });
});
