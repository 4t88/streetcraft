import { describe, expect, it } from 'vitest';
import indexHtml from '../../../../index.html?raw';
import tokensCss from '../../../styles/tokens.css?raw';
import { findThemeColorMeta, THEME_COLORS } from './themeColor';

/** The `--color-surface` value declared in the first CSS block matched. */
function surfaceIn(block: RegExp): string | undefined {
  const body = block.exec(tokensCss)?.[1];
  return /--color-surface:\s*(#[0-9a-f]{6});/i.exec(body ?? '')?.[1];
}

describe('browser theme colors (D-58)', () => {
  it('match the header surface token of each theme', () => {
    expect(THEME_COLORS.light).toBe(surfaceIn(/@theme static\s*\{([^}]*)\}/));
    expect(THEME_COLORS.dark).toBe(
      surfaceIn(/\[data-theme='dark'\]\s*\{([^}]*)\}/),
    );
  });

  it('are declared once in index.html, with the light value as the default, before the inline theme script', () => {
    const tags = indexHtml.match(/<meta name="theme-color"[^>]*>/g) ?? [];
    expect(tags).toEqual([
      `<meta name="theme-color" content="${THEME_COLORS.light}" />`,
    ]);
    expect(indexHtml.indexOf('name="theme-color"')).toBeLessThan(
      indexHtml.indexOf('<script>'),
    );
  });

  it('finds the single theme-color tag, or nothing when it is absent', () => {
    const page = document.implementation.createHTMLDocument('');
    expect(findThemeColorMeta(page)).toBeNull();

    const meta = page.createElement('meta');
    meta.name = 'theme-color';
    page.head.append(meta);
    expect(findThemeColorMeta(page)).toBe(meta);
  });
});
