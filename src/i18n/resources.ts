import enCommon from './locales/en/common.json';

/** Language used during development and as the fallback for every other locale (D-23). */
export const fallbackLanguage = 'en';

/** Namespace used when a translation key has no explicit namespace. */
export const defaultNamespace = 'common';

/**
 * Message catalogs bundled with the app, by locale and namespace.
 * English is the only locale until Phase 11 adds Spanish (D-25).
 */
export const resources = {
  en: {
    common: enCommon,
  },
} as const;
