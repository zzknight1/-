import type { NewsItem } from '../types.ts';

export interface RequestDescriptor<TBody> {
  url: string;
  method: 'POST';
  headers: Record<string, string>;
  body: TBody;
}

export function buildOpenAISummaryRequest(
  item: NewsItem,
  apiKey: string,
  model = 'gpt-4.1-mini'
): RequestDescriptor<Record<string, unknown>> {
  return {
    url: 'https://api.openai.com/v1/responses',
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: {
      model,
      input: [
        {
          role: 'system',
          content:
            '你是全球新闻雷达的中文编辑。请保留事实，不夸大，不添加来源中没有的信息。输出必须是严格 JSON。'
        },
        {
          role: 'user',
          content: `标题：${item.title}\n栏目：${item.category}\n原文摘要：${item.rawSummary ?? ''}\n链接：${item.url}`
        }
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'news_summary',
          strict: true,
          schema: {
            type: 'object',
            additionalProperties: false,
            required: ['zhTitle', 'zhSummary', 'tags', 'importance'],
            properties: {
              zhTitle: { type: 'string' },
              zhSummary: { type: 'string' },
              tags: {
                type: 'array',
                items: { type: 'string' },
                maxItems: 5
              },
              importance: {
                type: 'number',
                minimum: 0,
                maximum: 1
              }
            }
          }
        }
      }
    }
  };
}

export function buildDeepLTranslateRequest(
  text: string,
  apiKey: string,
  useProEndpoint: boolean
): RequestDescriptor<FormData> {
  const body = new FormData();
  body.set('auth_key', apiKey);
  body.set('text', text);
  body.set('target_lang', 'ZH');

  return {
    url: useProEndpoint ? 'https://api.deepl.com/v2/translate' : 'https://api-free.deepl.com/v2/translate',
    method: 'POST',
    headers: {},
    body
  };
}
