import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import en from '../src/i18n/locales/en/common.json' with { type: 'json' };
import { tokenColor } from './support';

/** The brand header's three size tiers (D-58), in CSS pixels. */
const tiers = {
  wide: { logo: 48, title: 24, tagline: 13, taglineLineHeight: 1.25 },
  mobile: { logo: 40, title: 20, tagline: 12, taglineLineHeight: 1.25 },
  narrow: { logo: 32, title: 18, tagline: 12, taglineLineHeight: 1.2 },
} as const;

/** Widths around each tier boundary: 768 px (D-46 `md`) and 360 px (`xs`). */
const widths = [
  { width: 1280, tier: tiers.wide },
  { width: 820, tier: tiers.wide },
  { width: 390, tier: tiers.mobile },
  { width: 360, tier: tiers.mobile },
  { width: 359, tier: tiers.narrow },
  { width: 320, tier: tiers.narrow },
] as const;

const FONT_URL = '/fonts/manrope/manrope-latin-700-normal.woff2';

const logo = (page: Page) => page.getByRole('banner').locator('img');
const title = (page: Page) => page.getByRole('heading', { level: 1 });
const tagline = (page: Page) =>
  page.getByRole('banner').getByText(en.app.tagline, { exact: true });

/** Loads the app and waits until web fonts have settled, so sizes are final. */
async function open(page: Page): Promise<void> {
  await page.goto('/');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

for (const { width, tier } of widths) {
  test.describe(`brand header at ${String(width)} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('uses the approved sizes, stays within 72 px, and does not overflow', async ({
      page,
    }) => {
      await open(page);

      const logoBox = await logo(page).boundingBox();
      const header = await page.getByRole('banner').boundingBox();
      if (!logoBox || !header) throw new Error('The header is missing.');

      expect(logoBox.width).toBeCloseTo(tier.logo, 1);
      expect(logoBox.height).toBeCloseTo(tier.logo, 1);
      await expect(title(page)).toHaveCSS(
        'font-size',
        `${String(tier.title)}px`,
      );
      await expect(tagline(page)).toHaveCSS(
        'font-size',
        `${String(tier.tagline)}px`,
      );
      const lineHeight = await tagline(page).evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).lineHeight),
      );
      expect(lineHeight).toBeCloseTo(tier.tagline * tier.taglineLineHeight, 2);

      expect(header.height).toBeLessThanOrEqual(72);
      test.info().annotations.push({
        type: 'header height',
        description: `${String(width)} px: ${String(header.height)} px`,
      });

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('shows the whole tagline in at most two lines', async ({ page }) => {
      await open(page);

      await expect(tagline(page)).toBeVisible();
      const lines = await tagline(page).evaluate((element) => {
        const lineHeight = Number.parseFloat(
          getComputedStyle(element).lineHeight,
        );
        return Math.round(element.getBoundingClientRect().height / lineHeight);
      });
      expect(lines).toBeGreaterThanOrEqual(1);
      expect(lines).toBeLessThanOrEqual(2);
      // Never cut off: it wraps instead of truncating, nothing hides overflow,
      // nothing spills sideways, and the whole box sits inside the header.
      const shown = await tagline(page).evaluate((element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        const header = element.closest('header')?.getBoundingClientRect();
        return {
          overflow: style.overflow,
          whiteSpace: style.whiteSpace,
          spillsSideways: element.scrollWidth > element.clientWidth,
          insideHeader:
            header !== undefined &&
            box.top >= header.top &&
            box.bottom <= header.bottom &&
            box.left >= header.left &&
            box.right <= header.right,
        };
      });
      expect(shown).toEqual({
        overflow: 'visible',
        whiteSpace: 'normal',
        spillsSideways: false,
        insideHeader: true,
      });
    });

    test('keeps the logo in its original square proportions', async ({
      page,
    }) => {
      await open(page);

      const { natural, rendered } = await logo(page).evaluate(
        (image: HTMLImageElement) => ({
          natural: image.naturalWidth / image.naturalHeight,
          rendered: image.clientWidth / image.clientHeight,
        }),
      );
      expect(natural).toBe(1);
      expect(rendered).toBe(natural);
    });
  });
}

test.describe('brand header details', () => {
  test('uses the approved padding and gaps in each tier', async ({ page }) => {
    const measure = async (width: number) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      return page.evaluate(() => {
        const header = document.querySelector('header');
        const brand = header?.firstElementChild;
        const words = document.querySelector('h1')?.parentElement;
        if (!header || !brand || !words) throw new Error('Header is missing.');
        const style = getComputedStyle(header);
        return {
          padding: `${style.paddingTop} ${style.paddingRight}`,
          headerGap: style.columnGap,
          logoGap: getComputedStyle(brand).columnGap,
          titleGap: getComputedStyle(words).rowGap,
        };
      });
    };

    expect(await measure(320)).toEqual({
      padding: '6px 8px',
      headerGap: '6px',
      logoGap: '6px',
      titleGap: '1px',
    });
    // From 360 px up the header keeps its existing padding.
    expect(await measure(390)).toEqual({
      padding: '8px 12px',
      headerGap: '12px',
      logoGap: '8px',
      titleGap: '2px',
    });
    expect(await measure(1280)).toEqual({
      padding: '8px 16px',
      headerGap: '12px',
      logoGap: '12px',
      titleGap: '3px',
    });
  });

  test('styles the title and tagline as approved, in both themes', async ({
    page,
  }) => {
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await open(page);

      await expect(title(page)).toHaveCSS('font-weight', '700');
      await expect(title(page)).toHaveCSS('letter-spacing', '-0.48px');
      await expect(title(page)).toHaveCSS('line-height', '25.2px');
      await expect(title(page).locator('span')).toHaveCSS(
        'color',
        await tokenColor(page, '--color-accent'),
      );
      await expect(tagline(page)).toHaveCSS('font-style', 'italic');
      await expect(tagline(page)).toHaveCSS(
        'color',
        await tokenColor(page, '--color-fg-muted'),
      );
    }
  });

  test('the heading is named by the wordmark, and the logo is decorative', async ({
    page,
  }) => {
    await open(page);

    await expect(
      page.getByRole('heading', { level: 1, name: en.app.name }),
    ).toBeVisible();
    await expect(logo(page)).toHaveAttribute('alt', '');
    await expect(page.getByRole('banner').getByRole('img')).toHaveCount(0);
  });

  test('uses the original PNG logo as the only favicon', async ({ page }) => {
    await open(page);

    const icons = page.locator('link[rel~="icon"]');
    await expect(icons).toHaveCount(1);
    await expect(icons).toHaveAttribute('href', '/brand/streetcraft-logo.png');
    await expect(icons).toHaveAttribute('type', 'image/png');
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(0);
  });
});

test.describe('title font (D-60)', () => {
  test('index.css declares exactly one web font: self-hosted Manrope Bold with swap', () => {
    // Read from disk: unit tests load only tokens.css, so this check lives here.
    const indexCss = readFileSync(
      new URL('../src/styles/index.css', import.meta.url),
      'utf8',
    );
    const faces = indexCss.match(/@font-face\s*\{[^}]*\}/g) ?? [];

    expect(faces).toHaveLength(1);
    const [face = ''] = faces;
    expect(face).toMatch(/font-family:\s*'Manrope';/);
    expect(face).toMatch(/font-weight:\s*700;/);
    expect(face).toMatch(/font-style:\s*normal;/);
    expect(face).toMatch(/font-display:\s*swap;/);
    expect(face).toMatch(
      /src:\s*url\('\/fonts\/manrope\/manrope-latin-700-normal\.woff2'\)\s*format\('woff2'\);/,
    );
    expect(indexCss).not.toMatch(/fonts\.googleapis|@import url/);
  });

  test('the title uses Manrope Bold; the tagline and other text keep the system font', async ({
    page,
  }) => {
    await open(page);

    const fonts = await page.evaluate(() => {
      const family = (selector: string) => {
        const element = document.querySelector(selector);
        return element ? getComputedStyle(element).fontFamily : '';
      };
      return {
        manropeLoaded: [...document.fonts].some(
          (face) =>
            face.family.replaceAll('"', '') === 'Manrope' &&
            face.weight === '700' &&
            face.status === 'loaded',
        ),
        usable: document.fonts.check('700 24px Manrope'),
        title: family('h1'),
        tagline: family('header p'),
        page: getComputedStyle(document.documentElement).fontFamily,
        button: family('main button'),
      };
    });

    expect(fonts.manropeLoaded).toBe(true);
    expect(fonts.usable).toBe(true);
    expect(fonts.title).toMatch(/^"?Manrope"?, system-ui/);
    expect(fonts.page).toMatch(/^system-ui/);
    expect(fonts.tagline).toBe(fonts.page);
    expect(fonts.button).toBe(fonts.page);
  });

  test('the font is requested once, through the preload', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === FONT_URL) {
        requests.push(request.url());
      }
    });

    await open(page);

    expect(requests).toHaveLength(1);
    await expect(
      page.locator(`link[rel="preload"][href="${FONT_URL}"]`),
    ).toHaveAttribute('crossorigin', '');
  });

  test('falls back to the system font when Manrope cannot load', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route(`**${FONT_URL}`, (route) => route.abort());
    await page.setViewportSize({ width: 320, height: 640 });

    await open(page);

    const status = await page.evaluate(() =>
      [...document.fonts]
        .filter((face) => face.family.replaceAll('"', '') === 'Manrope')
        .map((face) => face.status),
    );
    expect(status).not.toContain('loaded');
    expect(
      await page.evaluate(() => document.fonts.check('700 18px Manrope')),
    ).toBe(false);

    await expect(
      page.getByRole('heading', { level: 1, name: en.app.name }),
    ).toBeVisible();
    await expect(tagline(page)).toBeVisible();
    const header = await page.getByRole('banner').boundingBox();
    expect(header?.height).toBeLessThanOrEqual(72);
    expect(errors).toEqual([]);
  });
});
