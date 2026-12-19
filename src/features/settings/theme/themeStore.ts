import {
  getBrowserStorage,
  loadPreferences,
  savePreferences,
  type ThemePreference,
} from '../../../persistence/preferences';
import { findThemeColorMeta, THEME_COLORS } from './themeColor';

export type ResolvedTheme = 'light' | 'dark';

export interface ThemeState {
  /** What the user chose: light, dark, or follow the system. */
  readonly preference: ThemePreference;
  /** What is actually shown. */
  readonly resolved: ResolvedTheme;
}

export interface ThemeStore {
  getState: () => ThemeState;
  setPreference: (preference: ThemePreference) => void;
  /** Subscribes to state changes. Returns an unsubscribe function. */
  subscribe: (listener: () => void) => () => void;
  /** Stops listening to system changes. Needed only by tests. */
  dispose: () => void;
}

export interface ThemeStoreEnvironment {
  readonly storage: Storage | null;
  readonly root: HTMLElement;
  readonly matchMedia: (query: string) => MediaQueryList;
  /**
   * The page's `<meta name="theme-color">`, kept in step with the resolved
   * theme. Omitted or null: there is no browser theme color to update.
   */
  readonly themeColorMeta?: HTMLMetaElement | null;
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === 'system') return systemPrefersDark ? 'dark' : 'light';
  return preference;
}

function defaultEnvironment(): ThemeStoreEnvironment {
  return {
    storage: getBrowserStorage(),
    root: document.documentElement,
    matchMedia: (query) => window.matchMedia(query),
    themeColorMeta: findThemeColorMeta(document),
  };
}

/**
 * Holds the theme preference, keeps it in localStorage, and applies the
 * resolved theme to the page through the data-theme attribute and the browser
 * theme color. While the preference is "system" it follows operating-system
 * changes.
 */
export function createThemeStore(
  environment: ThemeStoreEnvironment = defaultEnvironment(),
): ThemeStore {
  const { storage, root, matchMedia, themeColorMeta = null } = environment;
  const darkQuery = matchMedia(DARK_QUERY);
  const listeners = new Set<() => void>();

  const computeState = (preference: ThemePreference): ThemeState => ({
    preference,
    resolved: resolveTheme(preference, darkQuery.matches),
  });

  const apply = (state: ThemeState): void => {
    root.setAttribute('data-theme', state.resolved);
    themeColorMeta?.setAttribute('content', THEME_COLORS[state.resolved]);
  };

  const update = (next: ThemeState): void => {
    apply(next);
    if (
      next.preference === state.preference &&
      next.resolved === state.resolved
    ) {
      return;
    }
    state = next;
    listeners.forEach((listener) => {
      listener();
    });
  };

  let state = computeState(loadPreferences(storage).theme);
  apply(state);

  const onSystemChange = (): void => {
    if (state.preference === 'system') update(computeState('system'));
  };
  darkQuery.addEventListener('change', onSystemChange);

  return {
    getState: () => state,
    setPreference: (preference) => {
      // Keep any other stored preferences (added in later phases) intact.
      savePreferences(
        { ...loadPreferences(storage), theme: preference },
        storage,
      );
      update(computeState(preference));
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose: () => {
      darkQuery.removeEventListener('change', onSystemChange);
      listeners.clear();
    },
  };
}
