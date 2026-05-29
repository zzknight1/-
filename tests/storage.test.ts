import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mergeSettings } from '../src/services/storage.ts';

describe('storage settings merging', () => {
  it('deep merges provider defaults so old stored settings remain compatible', () => {
    const settings = mergeSettings({
      refreshIntervalMinutes: 15,
      providers: {
        openaiApiKey: 'sk-existing'
      }
    });

    assert.equal(settings.refreshIntervalMinutes, 15);
    assert.equal(settings.providers.openaiApiKey, 'sk-existing');
    assert.equal(settings.providers.openaiModel, 'gpt-4.1-mini');
    assert.equal(settings.providers.deeplEnabled, false);
  });
});
