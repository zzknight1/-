import type { ExtensionSettings, NewsItem } from '../types.ts';
import { buildDeepLTranslateRequest, buildOpenAISummaryRequest } from './providers.ts';

interface OpenAISummary {
  zhTitle: string;
  zhSummary: string;
  tags: string[];
  importance: number;
}

export async function enrichNewsItems(items: NewsItem[], settings: ExtensionSettings, limit = 6): Promise<NewsItem[]> {
  const providers = settings.providers;
  if (!providers.openaiEnabled && !providers.deeplEnabled) {
    return items;
  }

  const enriched = [...items];
  const targets = enriched.filter((item) => !item.zhTitle || !item.zhSummary).slice(0, limit);

  for (const target of targets) {
    try {
      const next = providers.openaiEnabled && providers.openaiApiKey
        ? await summarizeWithOpenAI(target, providers.openaiApiKey, providers.openaiModel)
        : await translateWithDeepL(target, providers.deeplApiKey, providers.deeplUseProEndpoint);
      const index = enriched.findIndex((item) => item.id === target.id);
      if (index >= 0) {
        enriched[index] = { ...enriched[index], ...next };
      }
    } catch {
      continue;
    }
  }

  return enriched;
}

async function summarizeWithOpenAI(item: NewsItem, apiKey: string, model: string): Promise<Partial<NewsItem>> {
  const request = buildOpenAISummaryRequest(item, apiKey, model);
  const response = await fetch(request.url, {
    method: request.method,
    headers: request.headers,
    body: JSON.stringify(request.body)
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed: ${response.status}`);
  }

  const payload = await response.json();
  const summary = JSON.parse(extractOpenAIText(payload)) as OpenAISummary;

  return {
    zhTitle: summary.zhTitle,
    zhSummary: summary.zhSummary,
    tags: summary.tags,
    importance: summary.importance
  };
}

async function translateWithDeepL(item: NewsItem, apiKey: string, useProEndpoint: boolean): Promise<Partial<NewsItem>> {
  if (!apiKey) {
    return {};
  }

  const title = await translateText(item.title, apiKey, useProEndpoint);
  const summary = item.rawSummary ? await translateText(item.rawSummary, apiKey, useProEndpoint) : '';

  return {
    zhTitle: title,
    zhSummary: summary
  };
}

async function translateText(text: string, apiKey: string, useProEndpoint: boolean): Promise<string> {
  const request = buildDeepLTranslateRequest(text, apiKey, useProEndpoint);
  const response = await fetch(request.url, {
    method: request.method,
    body: request.body
  });

  if (!response.ok) {
    throw new Error(`DeepL request failed: ${response.status}`);
  }

  const payload = await response.json();
  return payload.translations?.[0]?.text ?? text;
}

function extractOpenAIText(payload: unknown): string {
  if (typeof payload !== 'object' || payload === null) {
    throw new Error('Invalid OpenAI response');
  }

  const response = payload as { output_text?: string; output?: Array<{ content?: Array<{ text?: string }> }> };
  if (response.output_text) {
    return response.output_text;
  }

  const contentText = response.output?.flatMap((entry) => entry.content ?? []).find((content) => content.text)?.text;
  if (!contentText) {
    throw new Error('OpenAI response did not include text output');
  }
  return contentText;
}
