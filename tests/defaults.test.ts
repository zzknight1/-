import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  DEFAULT_SOURCES,
  getSourceWeights
} from '../src/config/defaults.ts';

describe('default extension configuration', () => {
  it('ships the planned categories and curated enabled sources', () => {
    assert.deepEqual(
      DEFAULT_CATEGORIES.map((category) => category.id),
      ['world', 'economy', 'finance', 'technology', 'science']
    );
    assert.ok(DEFAULT_SOURCES.length >= 8);
    assert.ok(DEFAULT_SOURCES.every((source) => source.enabled));
  });

  it('uses 30 minute refresh and high-heat notifications by default', () => {
    assert.equal(DEFAULT_SETTINGS.refreshIntervalMinutes, 30);
    assert.equal(DEFAULT_SETTINGS.notificationsEnabled, true);
    assert.ok(DEFAULT_SETTINGS.notificationThreshold >= 80);
  });

  it('exposes source weights for hotness scoring', () => {
    const weights = getSourceWeights(DEFAULT_SOURCES);

    assert.equal(weights['bbc-world'], 1.2);
    assert.ok(Object.keys(weights).length >= 8);
  });
});
