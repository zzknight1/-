import type { ExtensionSettings, NewsCategory, NewsSource } from '../types.ts';

export interface CategoryDefinition {
  id: NewsCategory;
  label: string;
}

export const DEFAULT_CATEGORIES: CategoryDefinition[] = [
  { id: 'world', label: '全球' },
  { id: 'economy', label: '经济' },
  { id: 'finance', label: '财经' },
  { id: 'technology', label: '科技' },
  { id: 'science', label: '科学' }
];

export const DEFAULT_SETTINGS: ExtensionSettings = {
  refreshIntervalMinutes: 30,
  notificationsEnabled: true,
  notificationThreshold: 80,
  preferredProvider: 'openai',
  providers: {
    openaiApiKey: '',
    openaiModel: 'gpt-4.1-mini',
    openaiEnabled: false,
    deeplApiKey: '',
    deeplUseProEndpoint: false,
    deeplEnabled: false
  }
};

export const DEFAULT_SOURCES: NewsSource[] = [
  {
    id: 'bbc-world',
    name: 'BBC World',
    category: 'world',
    type: 'rss',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    enabled: true,
    weight: 1.2
  },
  {
    id: 'guardian-world',
    name: 'The Guardian World',
    category: 'world',
    type: 'rss',
    url: 'https://www.theguardian.com/world/rss',
    enabled: true,
    weight: 1.1
  },
  {
    id: 'bbc-business',
    name: 'BBC Business',
    category: 'economy',
    type: 'rss',
    url: 'https://feeds.bbci.co.uk/news/business/rss.xml',
    enabled: true,
    weight: 1.2
  },
  {
    id: 'guardian-business',
    name: 'The Guardian Business',
    category: 'economy',
    type: 'rss',
    url: 'https://www.theguardian.com/business/rss',
    enabled: true,
    weight: 1.1
  },
  {
    id: 'cnbc-finance',
    name: 'CNBC Top News',
    category: 'finance',
    type: 'rss',
    url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html',
    enabled: true,
    weight: 1
  },
  {
    id: 'bbc-tech',
    name: 'BBC Technology',
    category: 'technology',
    type: 'rss',
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
    enabled: true,
    weight: 1.2
  },
  {
    id: 'guardian-tech',
    name: 'The Guardian Technology',
    category: 'technology',
    type: 'rss',
    url: 'https://www.theguardian.com/technology/rss',
    enabled: true,
    weight: 1.1
  },
  {
    id: 'hacker-news',
    name: 'Hacker News',
    category: 'technology',
    type: 'rss',
    url: 'https://news.ycombinator.com/rss',
    enabled: true,
    weight: 0.9
  },
  {
    id: 'bbc-science',
    name: 'BBC Science',
    category: 'science',
    type: 'rss',
    url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
    enabled: true,
    weight: 1.2
  },
  {
    id: 'guardian-science',
    name: 'The Guardian Science',
    category: 'science',
    type: 'rss',
    url: 'https://www.theguardian.com/science/rss',
    enabled: true,
    weight: 1.1
  },
  {
    id: 'nasa-news',
    name: 'NASA News',
    category: 'science',
    type: 'rss',
    url: 'https://www.nasa.gov/news-release/feed/',
    enabled: true,
    weight: 1
  }
];

export function getSourceWeights(sources: NewsSource[]): Record<string, number> {
  return sources.reduce<Record<string, number>>((weights, source) => {
    weights[source.id] = source.weight ?? 1;
    return weights;
  }, {});
}
