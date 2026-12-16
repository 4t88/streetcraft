/**
 * Global user preferences, stored locally (D-03, D-45).
 *
 * Only the theme exists in Phase 02. Phase 11 extends this record. Stored data
 * is validated field by field on read, and unavailable or corrupt storage falls
 * back to defaults instead of breaking the app.
 *
 * Keep the storage key and the validation rules in step with the inline script
 * in index.html, which applies the theme before React starts. A unit test runs
 * that script against this module.
 */

export type ThemePreference = 'light' | 'dark' | 'system';

export const THEME_PREFERENCES: readonly ThemePreference[] = [
  'light',
  'dark',
  'system',
];

export interface Preferences {
  /** Schema version of the stored record. */
  readonly version: 1;
  readonly theme: ThemePreference;
}

export const PREFERENCES_STORAGE_KEY = 'streetcraft.preferences';

export const DEFAULT_PREFERENCES: Preferences = {
  version: 1,
  theme: 'system',
};

function isThemePreference(value: unknown): value is ThemePreference {
  return THEME_PREFERENCES.some((theme) => theme === value);
}

/** Turns stored text into valid preferences. Never throws. */
export function parsePreferences(raw: string | null): Preferences {
  if (raw === null) return DEFAULT_PREFERENCES;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return DEFAULT_PREFERENCES;
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return DEFAULT_PREFERENCES;
  }
  const record = parsed as Record<string, unknown>;

  // A record from an unknown (for example newer) version is not trusted.
  if (record.version !== DEFAULT_PREFERENCES.version) {
    return DEFAULT_PREFERENCES;
  }

  return {
    version: DEFAULT_PREFERENCES.version,
    theme: isThemePreference(record.theme)
      ? record.theme
      : DEFAULT_PREFERENCES.theme,
  };
}

/**
 * Returns the browser's localStorage, or null when it is missing or blocked.
 * Merely reading the property can throw (for example with blocked cookies).
 */
export function getBrowserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadPreferences(
  storage: Storage | null = getBrowserStorage(),
): Preferences {
  if (storage === null) return DEFAULT_PREFERENCES;
  try {
    return parsePreferences(storage.getItem(PREFERENCES_STORAGE_KEY));
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/** Saves preferences. Returns false if storage is unavailable or full. */
export function savePreferences(
  preferences: Preferences,
  storage: Storage | null = getBrowserStorage(),
): boolean {
  if (storage === null) return false;
  try {
    storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}
