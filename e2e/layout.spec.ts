import { expect, test } from '@playwright/test';
import en from '../src/i18n/locales/en/common.json' with { type: 'json' };
import { viewports } from './support';

for (const [name, size] of Object.entries(viewports)) {
  test.describe(`${name} layout (${String(size.width)}x${String(size.height)})`, () => {
    test.use({ viewport: size });

    test('fits the viewport without horizontal scrolling', async ({ page }) => {
      await page.goto('/');

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('keeps the map area dominant and the top bar compact', async ({
      page,
    }) => {
      await page.goto('/');

      const map = await page
        .getByRole('region', { name: en.map.title })
        .boundingBox();
      const header = await page.getByRole('banner').boundingBox();
      if (!map || !header) throw new Error('Layout regions are missing.');

      expect(map.width).toBeGreaterThanOrEqual(size.width * 0.9);
      expect(map.height).toBeGreaterThanOrEqual(size.height * 0.75);
      expect(header.height).toBeLessThanOrEqual(72);
      expect(header.width).toBeGreaterThanOrEqual(size.width - 1);
    });

    test('keeps the top bar on one row with the brand and the theme switcher', async ({
      page,
    }) => {
      await page.goto('/');

      const heading = await page
        .getByRole('heading', { level: 1 })
        .boundingBox();
      const group = await page
        .getByRole('group', { name: en.theme.legend })
        .boundingBox();
      if (!heading || !group) throw new Error('Top bar content is missing.');

      expect(heading.y).toBeLessThan(group.y + group.height);
      expect(group.x + group.width).toBeLessThanOrEqual(size.width);
    });

    test('has touch-friendly controls below desktop and compact controls on desktop', async ({
      page,
    }) => {
      await page.goto('/');

      const radios = page.getByRole('radio');
      for (const radio of await radios.all()) {
        const box = await radio
          .locator('xpath=following-sibling::span')
          .boundingBox();
        if (!box) throw new Error('A theme option has no box.');
        const minimum = name === 'desktop' ? 32 : 44;
        expect(box.height).toBeGreaterThanOrEqual(minimum);
        expect(box.width).toBeGreaterThanOrEqual(minimum);
      }
    });

    test('shows option text from tablet up and icons only on mobile', async ({
      page,
    }) => {
      await page.goto('/');

      const text = page.getByText(en.theme.dark, { exact: true });
      const box = await text.boundingBox();
      if (!box) throw new Error('Option text has no box.');

      if (name === 'mobile') {
        // Visually hidden but still the accessible name.
        expect(box.width).toBeLessThanOrEqual(2);
        await expect(
          page.getByRole('radio', { name: en.theme.dark }),
        ).toBeAttached();
      } else {
        expect(box.width).toBeGreaterThan(10);
      }
    });
  });
}

test.describe('view-only mobile shell (D-20)', () => {
  test.use({ viewport: viewports.mobile });

  test('offers viewing controls only, no editing controls', async ({
    page,
  }) => {
    await page.goto('/');

    // The only buttons are the map view controls (viewing, not editing).
    const buttons = page.getByRole('button');
    await expect(buttons).toHaveCount(3);
    expect(
      await buttons.evaluateAll((all) =>
        all.map((button) => button.getAttribute('aria-label')),
      ),
    ).toEqual([en.map.zoomOut, en.map.zoomIn, en.map.resetView]);
    await expect(page.getByRole('toolbar')).toHaveCount(0);
    await expect(page.getByRole('radio')).toHaveCount(3);
  });
});
