import { describe, expect, it } from 'vitest';
import { bindDocumentToLanguage, createI18n } from '.';
import indexHtml from '../../index.html?raw';
import en from './locales/en/common.json';

describe('createI18n', () => {
  it('starts in English with the bundled catalog loaded synchronously', () => {
    const i18n = createI18n();

    expect(i18n.isInitialized).toBe(true);
    expect(i18n.language).toBe('en');
    expect(i18n.t('app.name')).toBe(en.app.name);
  });

  it('falls back to English for a locale without a catalog', async () => {
    const i18n = createI18n();

    await i18n.changeLanguage('es');

    expect(i18n.language).toBe('es');
    expect(i18n.t('map.title')).toBe(en.map.title);
  });

  it('creates independent instances', async () => {
    const first = createI18n();
    const second = createI18n();

    await first.changeLanguage('es');

    expect(second.language).toBe('en');
  });

  it('types translation keys against the English catalog', () => {
    const i18n = createI18n();

    // @ts-expect-error -- an unknown key must fail type-checking.
    const missing = i18n.t('app.doesNotExist');

    // At runtime i18next returns the key itself for an unknown key.
    expect(missing).toBe('app.doesNotExist');
  });
});

describe('bindDocumentToLanguage', () => {
  it('sets the document language and title, and updates them on language change', async () => {
    const i18n = createI18n();
    const targetDocument = document.implementation.createHTMLDocument('');

    bindDocumentToLanguage(i18n, targetDocument);

    expect(targetDocument.documentElement.lang).toBe('en');
    expect(targetDocument.title).toBe(en.app.documentTitle);

    await i18n.changeLanguage('es');

    expect(targetDocument.documentElement.lang).toBe('es');
    expect(targetDocument.title).toBe(en.app.documentTitle);
  });
});

describe('fallback document title in index.html', () => {
  it('matches the catalog title, so the tab never shows a different name before startup', () => {
    const fallback = /<title>([^<]*)<\/title>/.exec(indexHtml)?.[1];

    expect(fallback).toBe(en.app.documentTitle);
  });

  it('is the approved lowercase product title', () => {
    expect(en.app.documentTitle).toBe('streetcraft.');
  });
});
