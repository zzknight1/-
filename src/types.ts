export type NewsCategory = 'world' | 'economy' | 'finance' | 'technology' | 'science';

export type NewsSourceType = 'rss' | 'api' | 'html';

export interface NewsSource {
  id: string;
  name: string;
  category: NewsCategory;
  type: NewsSourceType;
  url: string;
  enabled: boolean;
  parserId?: string;
  weight?: number;
  lastError?: string;
  lastFetchedAt?: string;
}

export interface NewsItem {
  id: string;
  sourceId: string;
  title: string;
  url: string;
  publishedAt: string;
  category: NewsCategory;
  rawSummary?: string;
  zhTitle?: string;
  zhSummary?: string;
  tags: string[];
  hotScore: number;
  importance?: number;
  isRead: boolean;
  isFavorite: boolean;
}

export interface ProviderConfig {
  openaiApiKey: string;
  openaiModel: string;
  openaiEnabled: boolean;
  deeplApiKey: string;
  deeplUseProEndpoint: boolean;
  deeplEnabled: boolean;
}

export interface ExtensionSettings {
  refreshIntervalMinutes: number;
  notificationsEnabled: boolean;
  notificationThreshold: number;
  preferredProvider: 'openai' | 'deepl' | 'none';
  providers: ProviderConfig;
}

export interface CachePolicy {
  maxAgeDays: number;
  maxItems: number;
}
