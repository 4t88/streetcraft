import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  PREFERENCES_STORAGE_KEY,
  parsePreferences,
} from '../../../persistence/preferences';
import { createFakeMediaQuery } from '../../../test/matchMedia';
import {
  createBrokenStorage,
  createMemoryStorage,
} from '../../../test/storage';
import { THEME_COLORS } from './themeColor';
import { createThemeStore, resolveTheme, type ThemeStore } from './themeStore';

const stores: ThemeStore[] = [];

function setup(
  options: { storage?: Storage | null; systemDark?: boolean } = {},
) {
  const media = createFakeMediaQuery(options.systemDark ?? false);
  const root = document.createElement('html');
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = THEME_COLORS.light;
  const storage =
    options.storage === undefined ? createMemoryStorage() : options.storage;
  const store = createThemeStore({
    storage,
    root,
    matchMedia: media.matchMedia,
    themeColorMeta: meta,
  });
  stores.push(store);
  return { store, media, root, storage, meta };
}

afterEach(() => {
  stores.splice(0).forEach((store) => {
    store.dispose();
  });
});

describe('resolveTheme', () => {
  it('uses an explicit preference regardless of the system', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('follows the system for the system preference', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });
});

describe('createThemeStore', () => {
  it('defaults to the system theme and applies it', () => {
    const { store, root } = setup({ systemDark: true });

    expect(store.getState()).toEqual({
      preference: 'system',
      resolved: 'dark',
    });
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('restores the saved preference', () => {
    const storage = createMemoryStorage({
      [PREFERENCES_STORAGE_KEY]: JSON.stringify({ version: 1, theme: 'light' }),
    });
    const { store, root } = setup({ storage, systemDark: true });

    expect(store.getState()).toEqual({
      preference: 'light',
      resolved: 'light',
    });
    expect(root.getAttribute('data-theme')).toBe('light');
  });

  it('applies and saves a new preference immediately', () => {
    const { store, root, storage } = setup();

    store.setPreference('dark');

    expect(store.getState()).toEqual({ preference: 'dark', resolved: 'dark' });
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(
      parsePreferences(storage?.getItem(PREFERENCES_STORAGE_KEY) ?? null),
    ).toEqual({
      version: 1,
      theme: 'dark',
    });
  });

  it('notifies subscribers and stops after unsubscribe', () => {
    const { store } = setup();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.setPreference('dark');
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.setPreference('light');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('follows system changes while the preference is system', () => {
    const { store, media, root } = setup({ systemDark: false });
    const listener = vi.fn();
    store.subscribe(listener);

    media.setMatches(true);

    expect(store.getState().resolved).toBe('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignores system changes when a theme is chosen explicitly', () => {
    const { store, media, root } = setup({ systemDark: false });
    store.setPreference('light');

    media.setMatches(true);

    expect(store.getState().resolved).toBe('light');
    expect(root.getAttribute('data-theme')).toBe('light');
  });

  it('keeps working when storage is unavailable', () => {
    const { store, root } = setup({ storage: createBrokenStorage() });

    expect(store.getState().preference).toBe('system');
    expect(() => {
      store.setPreference('dark');
    }).not.toThrow();
    expect(store.getState().preference).toBe('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('keeps working when there is no storage at all', () => {
    const { store } = setup({ storage: null });

    store.setPreference('dark');

    expect(store.getState().resolved).toBe('dark');
  });

  describe('browser theme color', () => {
    it('applies the color of the resolved system theme on creation', () => {
      const { meta } = setup({ systemDark: true });

      expect(meta.content).toBe(THEME_COLORS.dark);
    });

    it('applies the color of a restored explicit preference', () => {
      const storage = createMemoryStorage({
        [PREFERENCES_STORAGE_KEY]: JSON.stringify({
          version: 1,
          theme: 'dark',
        }),
      });
      const { meta } = setup({ storage, systemDark: false });

      expect(meta.content).toBe(THEME_COLORS.dark);
    });

    it('updates the color with each explicit choice', () => {
      const { store, meta } = setup({ systemDark: false });

      store.setPreference('dark');
      expect(meta.content).toBe(THEME_COLORS.dark);

      store.setPreference('light');
      expect(meta.content).toBe(THEME_COLORS.light);

      store.setPreference('system');
      expect(meta.content).toBe(THEME_COLORS.light);
    });

    it('follows live system changes in System mode', () => {
      const { media, meta } = setup({ systemDark: false });

      media.setMatches(true);
      expect(meta.content).toBe(THEME_COLORS.dark);

      media.setMatches(false);
      expect(meta.content).toBe(THEME_COLORS.light);
    });

    it('ignores system changes after an explicit choice', () => {
      const { store, media, meta } = setup({ systemDark: false });
      store.setPreference('light');

      media.setMatches(true);

      expect(meta.content).toBe(THEME_COLORS.light);
    });

    it('falls back to the system color when the stored value is corrupt', () => {
      const storage = createMemoryStorage({
        [PREFERENCES_STORAGE_KEY]: '{not json',
      });
      const { meta } = setup({ storage, systemDark: true });

      expect(meta.content).toBe(THEME_COLORS.dark);
    });

    it('keeps the color in step when storage is blocked', () => {
      const { store, meta } = setup({
        storage: createBrokenStorage(),
        systemDark: true,
      });
      expect(meta.content).toBe(THEME_COLORS.dark);

      store.setPreference('light');

      expect(meta.content).toBe(THEME_COLORS.light);
    });

    it('works without a theme-color tag', () => {
      const media = createFakeMediaQuery(false);
      const root = document.createElement('html');
      const store = createThemeStore({
        storage: createMemoryStorage(),
        root,
        matchMedia: media.matchMedia,
      });
      stores.push(store);

      expect(() => {
        store.setPreference('dark');
      }).not.toThrow();
      expect(root.getAttribute('data-theme')).toBe('dark');
    });
  });

  it('stops listening to the system on dispose', () => {
    const { store, media } = setup();
    expect(media.listenerCount()).toBe(1);

    store.dispose();

    expect(media.listenerCount()).toBe(0);
  });
});
