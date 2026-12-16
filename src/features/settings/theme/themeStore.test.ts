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
import { createThemeStore, resolveTheme, type ThemeStore } from './themeStore';

const stores: ThemeStore[] = [];

function setup(
  options: { storage?: Storage | null; systemDark?: boolean } = {},
) {
  const media = createFakeMediaQuery(options.systemDark ?? false);
  const root = document.createElement('html');
  const storage =
    options.storage === undefined ? createMemoryStorage() : options.storage;
  const store = createThemeStore({
    storage,
    root,
    matchMedia: media.matchMedia,
  });
  stores.push(store);
  return { store, media, root, storage };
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

  it('stops listening to the system on dispose', () => {
    const { store, media } = setup();
    expect(media.listenerCount()).toBe(1);

    store.dispose();

    expect(media.listenerCount()).toBe(0);
  });
});
