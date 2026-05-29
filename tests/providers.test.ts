import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeepLTranslateRequest,
  buildOpenAISummaryRequest
} from '../src/services/providers.ts';
import type { NewsItem } from '../src/types.ts';

const news: NewsItem = {
  id: 'n1',
  sourceId: 'bbc-world',
  title: 'AI chip demand lifts global markets',
  url: 'https://example.com/markets',
  publishedAt: '2026-05-28T05:00:00.000Z',
  category: 'economy',
  rawSummary: 'Stocks rose as demand for AI chips increased.',
  tags: [],
  hotScore: 0,
  isRead: false,
  isFavorite: false
};

describe('provider request builders', () => {
  it('builds an OpenAI request that asks for strict Chinese JSON output', () => {
    const request = buildOpenAISummaryRequest(news, 'sk-test');

    assert.equal(request.url, 'https://api.openai.com/v1/responses');
    assert.equal(request.headers.Authorization, 'Bearer sk-test');
    assert.match(JSON.stringify(request.body), /zhTitle/);
    assert.match(JSON.stringify(request.body), /zhSummary/);
    assert.match(JSON.stringify(request.body), /importance/);
  });

  it('builds a DeepL translate request for Simplified Chinese', () => {
    const request = buildDeepLTranslateRequest('Global markets rally', 'deepl-test', false);

    assert.equal(request.url, 'https://api-free.deepl.com/v2/translate');
    assert.equal(request.body.get('auth_key'), 'deepl-test');
    assert.equal(request.body.get('target_lang'), 'ZH');
    assert.equal(request.body.get('text'), 'Global markets rally');
  });
});
