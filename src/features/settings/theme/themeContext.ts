import { createContext, useContext, useSyncExternalStore } from 'react';
import type { ThemePreference } from '../../../persistence/preferences';
import type { ThemeState, ThemeStore } from './themeStore';

export const ThemeStoreContext = createContext<ThemeStore | null>(null);

export interface UseThemeResult extends ThemeState {
  setPreference: (preference: ThemePreference) => void;
}

/** Reads and changes the theme. Must be used inside a ThemeProvider. */
export function useTheme(): UseThemeResult {
  const store = useContext(ThemeStoreContext);
  if (store === null) {
    throw new Error('useTheme must be used inside a ThemeProvider.');
  }
  const state = useSyncExternalStore(store.subscribe, store.getState);
  return { ...state, setPreference: store.setPreference };
}
