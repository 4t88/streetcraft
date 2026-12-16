import { expect, test } from '@playwright/test';
import en from '../src/i18n/locales/en/common.json' with { type: 'json' };
import { PREFERENCES_KEY, presetTheme, tokenColor } from './support';

const html = 'html';

test.describe('theme', () => {
  test('defaults to System and follows the operating system, live', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');

    await expect(page.locator(html)).toHaveAttribute('data-theme', 'dark');
    await expect(
      page.getByRole('radio', { name: en.theme.system }),
    ).toBeChecked();

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator(html)).toHaveAttribute('data-theme', 'light');
  });

  test('an explicit choice applies immediately, persists, and survives a reload', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');

    await page.getByText(en.theme.dark, { exact: true }).click();

    await expect(
      page.getByRole('radio', { name: en.theme.dark }),
    ).toBeChecked();
    await expect(page.locator(html)).toHaveAttribute('data-theme', 'dark');
    expect(
      await page.evaluate(
        (key) => window.localStorage.getItem(key),
        PREFERENCES_KEY,
      ),
    ).toBe(JSON.stringify({ version: 1, theme: 'dark' }));

    await page.reload();

    await expect(page.locator(html)).toHaveAttribute('data-theme', 'dark');
    await expect(
      page.getByRole('radio', { name: en.theme.dark }),
    ).toBeChecked();
  });

  test('an explicit choice ignores later operating-system changes', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await page.getByText(en.theme.light, { exact: true }).click();

    await page.emulateMedia({ colorScheme: 'dark' });

    await expect(page.locator(html)).toHaveAttribute('data-theme', 'light');
  });

  test('theme applies to the whole shell, not just the root', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const surface = await tokenColor(page, '--color-surface');
    const lightHeader = await page
      .getByRole('banner')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(lightHeader).toBe(surface);

    await page.getByText(en.theme.dark, { exact: true }).click();

    const darkSurface = await tokenColor(page, '--color-surface');
    expect(darkSurface).not.toBe(surface);
    await expect(page.getByRole('banner')).toHaveCSS(
      'background-color',
      darkSurface,
    );
    await expect(
      page.getByRole('region', { name: en.shell.mapTitle }),
    ).toHaveCSS('background-color', await tokenColor(page, '--color-map-bg'));
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS(
      'color',
      await tokenColor(page, '--color-fg'),
    );
  });

  test('applies the saved theme before any script runs (no wrong-theme flash)', async ({
    page,
  }) => {
    await presetTheme(page, 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    // Block every script bundle: only the inline script in index.html can act.
    await page.route('**/*.js', (route) => route.abort());

    await page.goto('/');

    await expect(page.locator(html)).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator(html)).toHaveCSS(
      'background-color',
      await tokenColor(page, '--color-bg'),
    );
    // The dark background token, not the light one, is in effect.
    expect(await tokenColor(page, '--color-bg')).toBe('rgb(14, 21, 28)');
  });

  test('falls back to the system theme when the stored value is corrupt', async ({
    page,
  }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, '{definitely not json');
    }, PREFERENCES_KEY);
    await page.emulateMedia({ colorScheme: 'dark' });

    await page.goto('/');

    await expect(page.locator(html)).toHaveAttribute('data-theme', 'dark');
    await expect(
      page.getByRole('radio', { name: en.theme.system }),
    ).toBeChecked();
  });

  test('keeps working when storage is blocked', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('Storage is blocked.');
        },
      });
    });
    await page.emulateMedia({ colorScheme: 'dark' });

    await page.goto('/');
    await expect(page.locator(html)).toHaveAttribute('data-theme', 'dark');

    await page.getByText(en.theme.light, { exact: true }).click();
    await expect(page.locator(html)).toHaveAttribute('data-theme', 'light');
    expect(errors).toEqual([]);
  });
});

test.describe('theme switcher keyboard access', () => {
  test('is reachable with Tab and operable with the arrow keys', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');

    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('radio', { name: en.theme.system }),
    ).toBeFocused();

    await page.keyboard.press('ArrowLeft');
    await expect(
      page.getByRole('radio', { name: en.theme.dark }),
    ).toBeFocused();
    await expect(
      page.getByRole('radio', { name: en.theme.dark }),
    ).toBeChecked();
    await expect(page.locator(html)).toHaveAttribute('data-theme', 'dark');

    await page.keyboard.press('ArrowLeft');
    await expect(
      page.getByRole('radio', { name: en.theme.light }),
    ).toBeChecked();
    await expect(page.locator(html)).toHaveAttribute('data-theme', 'light');
  });

  test('shows a visible focus ring in the focus color, only for keyboard focus', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const option = page.locator('input[type="radio"]:focus-visible + span');

    await page.keyboard.press('Tab');

    await expect(option).toHaveCSS('outline-style', 'solid');
    await expect(option).toHaveCSS('outline-width', '2px');
    await expect(option).toHaveCSS(
      'outline-color',
      await tokenColor(page, '--color-focus'),
    );
  });

  test('moves focus past the control with Tab (no keyboard trap)', async ({
    page,
  }) => {
    await page.goto('/');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    const focusedTag = await page.evaluate(
      () => document.activeElement?.tagName,
    );
    expect(focusedTag).toBe('BODY');
  });
});
