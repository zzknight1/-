import type { ExtensionSettings, NewsSource } from '../types.ts';

export type RuntimeMessage =
  | { type: 'GET_STATE' }
  | { type: 'REFRESH_NEWS' }
  | { type: 'TOGGLE_FAVORITE'; id: string }
  | { type: 'MARK_READ'; id: string }
  | { type: 'SAVE_SETTINGS'; settings: ExtensionSettings }
  | { type: 'SAVE_SOURCES'; sources: NewsSource[] }
  | { type: 'OPEN_SIDE_PANEL' };
