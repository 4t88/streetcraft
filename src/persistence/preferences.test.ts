import { describe, expect, it } from 'vitest';
import { createBrokenStorage, createMemoryStorage } from '../test/storage';
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_KEY,
  loadPreferences,
  parsePreferences,
  savePreferences,
} from './preferences';

describe('parsePreferences', () => {
  it('returns defaults when nothing is stored', () => {
    expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES);
  });

  it('defaults the theme to system', () => {
    expect(DEFAULT_PREFERENCES.theme).toBe('system');
  });

  it.each(['light', 'dark', 'system'] as const)('accepts theme %s', (theme) => {
    expect(parsePreferences(JSON.stringify({ version: 1, theme }))).toEqual({
      version: 1,
      theme,
    });
  });

  it.each([
    ['text that is not JSON', 'not json'],
    ['a JSON string', '"dark"'],
    ['a JSON number', '42'],
    ['null', 'null'],
    ['an array', '[]'],
    ['a record without a version', JSON.stringify({ theme: 'dark' })],
    ['an unknown version', JSON.stringify({ version: 2, theme: 'dark' })],
    ['a non-numeric version', JSON.stringify({ version: '1', theme: 'dark' })],
  ])('falls back to defaults for %s', (_label, raw) => {
    expect(parsePreferences(raw)).toEqual(DEFAULT_PREFERENCES);
  });

  it('falls back to the default theme when the theme is invalid', () => {
    expect(
      parsePreferences(JSON.stringify({ version: 1, theme: 'sepia' })),
    ).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences(JSON.stringify({ version: 1 }))).toEqual(
      DEFAULT_PREFERENCES,
    );
  });

  it('ignores unknown extra fields', () => {
    expect(
      parsePreferences(JSON.stringify({ version: 1, theme: 'dark', extra: 1 })),
    ).toEqual({ version: 1, theme: 'dark' });
  });
});

describe('loadPreferences and savePreferences', () => {
  it('round-trips through storage', () => {
    const storage = createMemoryStorage();

    expect(savePreferences({ version: 1, theme: 'dark' }, storage)).toBe(true);

    expect(storage.getItem(PREFERENCES_STORAGE_KEY)).toBe(
      JSON.stringify({ version: 1, theme: 'dark' }),
    );
    expect(loadPreferences(storage)).toEqual({ version: 1, theme: 'dark' });
  });

  it('returns defaults when storage is empty', () => {
    expect(loadPreferences(createMemoryStorage())).toEqual(DEFAULT_PREFERENCES);
  });

  it('returns defaults when stored data is corrupt', () => {
    const storage = createMemoryStorage({ [PREFERENCES_STORAGE_KEY]: '{oops' });

    expect(loadPreferences(storage)).toEqual(DEFAULT_PREFERENCES);
  });

  it('returns defaults when storage is missing', () => {
    expect(loadPreferences(null)).toEqual(DEFAULT_PREFERENCES);
  });

  it('returns defaults when reading storage throws', () => {
    expect(loadPreferences(createBrokenStorage())).toEqual(DEFAULT_PREFERENCES);
  });

  it('reports failure instead of throwing when storage is missing or broken', () => {
    expect(savePreferences(DEFAULT_PREFERENCES, null)).toBe(false);
    expect(savePreferences(DEFAULT_PREFERENCES, createBrokenStorage())).toBe(
      false,
    );
  });
});
