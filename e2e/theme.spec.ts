import { expect, test, type Page } from '@playwright/test';
import en from '../src/i18n/locales/en/common.json' with { type: 'json' };
import { THEME_COLORS } from '../src/features/settings/theme/themeColor';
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
    await expect(page.getByRole('region', { name: en.map.title })).toHaveCSS(
      'background-color',
      await tokenColor(page, '--color-map-bg'),
    );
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

  test('shows a focus ring in the focus color for keyboard focus and none after a mouse click', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const optionBox = (value: string) =>
      page.locator(`input[type="radio"][value="${value}"] + span`);

    // Keyboard: Tab focuses the checked option (System) and shows the ring.
    await page.keyboard.press('Tab');
    await expect(optionBox('system')).toHaveCSS('outline-style', 'solid');
    await expect(optionBox('system')).toHaveCSS('outline-width', '2px');
    await expect(optionBox('system')).toHaveCSS(
      'outline-color',
      await tokenColor(page, '--color-focus'),
    );

    // Mouse: a fresh page, so no earlier keyboard use affects focus-visible.
    await page.reload();
    await page.getByText(en.theme.dark, { exact: true }).click();
    await expect(
      page.getByRole('radio', { name: en.theme.dark }),
    ).toBeFocused();
    await expect(optionBox('dark')).toHaveCSS('outline-style', 'none');
  });

  test('moves focus past the control with Tab (no keyboard trap)', async ({
    page,
  }) => {
    await page.goto('/');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Focus leaves the radio group and moves on to the next stop, the map.
    const focusedTag = await page.evaluate(
      () => document.activeElement?.tagName,
    );
    expect(focusedTag).toBe('CANVAS');
  });
});

test.describe('theme switcher in forced-colors mode (Windows High Contrast)', () => {
  /** Shares of a screenshot's pixels that match the given rgb() colors. */
  async function pixelShares(
    page: Page,
    png: Buffer,
    colors: readonly string[],
  ): Promise<number[]> {
    return page.evaluate(
      async ({ dataUrl, targets }) => {
        const image = new Image();
        image.src = dataUrl;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('No 2D canvas context.');
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, image.width, image.height);
        const rgb = targets.map((target) =>
          (target.match(/\d+/g) ?? []).slice(0, 3).map(Number),
        );
        const counts = rgb.map(() => 0);
        for (let i = 0; i < data.length; i += 4) {
          rgb.forEach(([r = 0, g = 0, b = 0], index) => {
            const near =
              Math.abs((data[i] ?? 0) - r) <= 8 &&
              Math.abs((data[i + 1] ?? 0) - g) <= 8 &&
              Math.abs((data[i + 2] ?? 0) - b) <= 8;
            if (near) counts[index] = (counts[index] ?? 0) + 1;
          });
        }
        const total = data.length / 4;
        return counts.map((count) => count / total);
      },
      {
        dataUrl: `data:image/png;base64,${png.toString('base64')}`,
        targets: colors,
      },
    );
  }

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`renders the checked option, label included, in the Highlight colors (${colorScheme} system colors)`, async ({
      page,
    }) => {
      // Reduced motion removes color transitions, so screenshots are stable.
      await page.emulateMedia({
        forcedColors: 'active',
        colorScheme,
        reducedMotion: 'reduce',
      });
      await page.goto('/');
      // The colors this browser uses for the Highlight system color pair.
      const highlight = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.backgroundColor = 'Highlight';
        probe.style.color = 'HighlightText';
        document.body.append(probe);
        const style = getComputedStyle(probe);
        const result = [style.backgroundColor, style.color];
        probe.remove();
        return result;
      });
      // The visible label text of an option (System is checked by default).
      const label = (value: string) =>
        page.locator(
          `input[type="radio"][value="${value}"] + span > span:last-child`,
        );

      // Checked: the Highlight background shows around the label text, and
      // the text is drawn in HighlightText. A Canvas backplate behind the text
      // (which hides it when HighlightText matches Canvas) would remove both.
      const expectHighlighted = async () => {
        const [background = 0, text = 0] = await pixelShares(
          page,
          await label('system').screenshot(),
          highlight,
        );
        expect(background).toBeGreaterThan(0.3);
        // Only proves that some label text is drawn in HighlightText; the
        // share depends on fonts, so the margin is deliberately wide.
        expect(text).toBeGreaterThan(0.005);
      };
      await expectHighlighted();

      // Unchecked options show no Highlight background.
      for (const value of ['light', 'dark']) {
        const [background = 0] = await pixelShares(
          page,
          await label(value).screenshot(),
          highlight,
        );
        expect(background).toBeLessThan(0.01);
      }

      // Hovering the checked option keeps the highlight.
      await page.getByText(en.theme.system, { exact: true }).hover();
      await expectHighlighted();

      // Keyboard focus stays visible, in the CanvasText system color.
      const canvasText = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.color = 'CanvasText';
        document.body.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
      });
      await page.mouse.move(0, 0);
      await page.keyboard.press('Tab');
      const focused = page.locator('input[type="radio"]:focus-visible + span');
      await expect(focused).toHaveCSS('outline-style', 'solid');
      await expect(focused).toHaveCSS('outline-width', '2px');
      await expect(focused).toHaveCSS('outline-color', canvasText);
    });
  }
});

test.describe('browser theme color (D-58)', () => {
  const themeColor = (page: Page) => page.locator('meta[name="theme-color"]');

  /** Converts #rrggbb to the rgb() form the browser reports for CSS colors. */
  const asRgb = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((start) =>
      Number.parseInt(hex.slice(start, start + 2), 16),
    );
    return `rgb(${String(r)}, ${String(g)}, ${String(b)})`;
  };

  test('there is exactly one theme-color tag', async ({ page }) => {
    await page.goto('/');

    await expect(themeColor(page)).toHaveCount(1);
  });

  test('matches the header surface in both themes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');

    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.light,
    );
    await expect(page.getByRole('banner')).toHaveCSS(
      'background-color',
      asRgb(THEME_COLORS.light),
    );

    await page.getByText(en.theme.dark, { exact: true }).click();

    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.dark,
    );
    await expect(page.getByRole('banner')).toHaveCSS(
      'background-color',
      asRgb(THEME_COLORS.dark),
    );
  });

  test('follows the system live in System mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.dark,
    );

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.light,
    );

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.dark,
    );
  });

  test('an explicit choice sets it, survives a reload, and ignores later system changes', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');

    await page.getByText(en.theme.dark, { exact: true }).click();
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.dark,
    );

    await page.reload();
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.dark,
    );

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.getByText(en.theme.light, { exact: true }).click();
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.light,
    );
    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.light,
    );
  });

  test('is set before any script bundle runs', async ({ page }) => {
    await presetTheme(page, 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    // Block every script bundle: only the inline script in index.html can act.
    await page.route('**/*.js', (route) => route.abort());

    await page.goto('/');

    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.dark,
    );
  });

  test('follows the system when the stored value is corrupt', async ({
    page,
  }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, '{definitely not json');
    }, PREFERENCES_KEY);
    await page.emulateMedia({ colorScheme: 'dark' });

    await page.goto('/');

    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.dark,
    );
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
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.dark,
    );

    await page.getByText(en.theme.light, { exact: true }).click();
    await expect(themeColor(page)).toHaveAttribute(
      'content',
      THEME_COLORS.light,
    );
    expect(errors).toEqual([]);
  });
});
