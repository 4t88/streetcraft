import { beforeEach, describe, expect, it } from 'vitest';
import indexHtml from '../../../../index.html?raw';
import {
  PREFERENCES_STORAGE_KEY,
  parsePreferences,
} from '../../../persistence/preferences';
import { createFakeMediaQuery } from '../../../test/matchMedia';
import {
  createBrokenStorage,
  createMemoryStorage,
} from '../../../test/storage';
import { resolveTheme } from './themeStore';

/**
 * index.html applies the theme before React starts so the page never flashes
 * the wrong theme. These tests run that real script, with a fake window, and
 * check it agrees with the TypeScript implementation.
 */
function inlineThemeScript(): string {
  const match = /<script>([\s\S]*?)<\/script>/.exec(indexHtml);
  if (!match?.[1]) {
    throw new Error('The inline theme script is missing from index.html.');
  }
  return match[1];
}

interface FakeWindow {
  readonly localStorage: Storage;
  readonly matchMedia: (query: string) => MediaQueryList;
}

function runInlineScript(fakeWindow: FakeWindow): string | null {
  // The project's own script is run on purpose, with window and document
  // supplied as arguments so each test controls storage and the system theme.
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const run = new Function('window', 'document', inlineThemeScript()) as (
    window: FakeWindow,
    document: Document,
  ) => void;
  run(fakeWindow, document);
  return document.documentElement.getAttribute('data-theme');
}

function fakeWindowWith(options: {
  stored: string | null;
  systemDark: boolean;
}): FakeWindow {
  const storage = createMemoryStorage(
    options.stored === null
      ? {}
      : { [PREFERENCES_STORAGE_KEY]: options.stored },
  );
  return {
    localStorage: storage,
    matchMedia: createFakeMediaQuery(options.systemDark).matchMedia,
  };
}

const storedValues: readonly (string | null)[] = [
  null,
  JSON.stringify({ version: 1, theme: 'light' }),
  JSON.stringify({ version: 1, theme: 'dark' }),
  JSON.stringify({ version: 1, theme: 'system' }),
  JSON.stringify({ version: 1, theme: 'sepia' }),
  JSON.stringify({ version: 2, theme: 'dark' }),
  JSON.stringify({ theme: 'dark' }),
  '{not json',
  'null',
  '42',
];

describe('inline theme script in index.html', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
  });

  it('is an inline classic script, not a module', () => {
    expect(indexHtml).toMatch(/<script>\s*\(function/);
  });

  describe.each([true, false])(
    'when the system prefers dark: %s',
    (systemDark) => {
      it.each(storedValues)(
        'agrees with the app for stored value %s',
        (stored) => {
          const expected = resolveTheme(
            parsePreferences(stored).theme,
            systemDark,
          );

          expect(runInlineScript(fakeWindowWith({ stored, systemDark }))).toBe(
            expected,
          );
        },
      );
    },
  );

  it('still follows the system when storage is blocked', () => {
    const blocked: FakeWindow = {
      localStorage: createBrokenStorage(),
      matchMedia: createFakeMediaQuery(true).matchMedia,
    };

    expect(runInlineScript(blocked)).toBe('dark');
  });

  it('still follows the system when reading the storage property throws', () => {
    const blocked = {
      get localStorage(): Storage {
        throw new Error('Access denied.');
      },
      matchMedia: createFakeMediaQuery(false).matchMedia,
    };

    expect(runInlineScript(blocked)).toBe('light');
  });
});
