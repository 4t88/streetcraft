import type { ResolvedTheme } from './themeStore';

/**
 * Browser UI color for each theme (D-58): the header surface, so the browser
 * toolbar on mobile blends with the top bar. Each value must equal
 * `--color-surface` for that theme in src/styles/tokens.css. The inline theme
 * script in index.html repeats these values because it runs before any
 * module loads; unit tests keep all three in step.
 */
export const THEME_COLORS: Readonly<Record<ResolvedTheme, string>> = {
  light: '#faf7ef',
  dark: '#16202a',
};

/** Finds the page's single `<meta name="theme-color">` tag, if present. */
export function findThemeColorMeta(document: Document): HTMLMetaElement | null {
  return document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
}
