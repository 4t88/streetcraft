import i18next, { type i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { defaultNamespace, fallbackLanguage, resources } from './resources';

/**
 * Creates and initializes an i18next instance with the bundled catalogs.
 * Initialization is synchronous because every catalog is bundled.
 */
export function createI18n(): i18n {
  const instance = i18next.createInstance();
  void instance.use(initReactI18next).init({
    resources,
    lng: fallbackLanguage,
    fallbackLng: fallbackLanguage,
    ns: [defaultNamespace],
    defaultNS: defaultNamespace,
    // React already escapes rendered text.
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  return instance;
}

/** Keeps the document language and title in step with the active language. */
export function bindDocumentToLanguage(
  instance: i18n,
  targetDocument: Document = document,
): void {
  const apply = (): void => {
    targetDocument.documentElement.lang = instance.language;
    targetDocument.title = instance.t('app.documentTitle');
  };
  apply();
  instance.on('languageChanged', apply);
}
