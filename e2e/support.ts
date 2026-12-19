import type { Page } from '@playwright/test';
import type { ThemePreference } from '../src/persistence/preferences';

/**
 * Viewport sizes at the approved breakpoints (D-46), plus the narrowest
 * supported phone width, where the header uses its smallest tier (D-58).
 */
export const viewports = {
  narrow: { width: 320, height: 640 },
  mobile: { width: 390, height: 844 },
  tablet: { width: 820, height: 1180 },
  desktop: { width: 1280, height: 800 },
} as const;

export const PREFERENCES_KEY = 'streetcraft.preferences';

/** Saves a theme preference before any page script runs, on every navigation. */
export async function presetTheme(
  page: Page,
  theme: ThemePreference,
): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => {
      window.localStorage.setItem(key, JSON.stringify(value));
    },
    { key: PREFERENCES_KEY, value: { version: 1, theme } },
  );
}

/** The browser's resolved rgb() string for a design-token color. */
export async function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('div');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}
