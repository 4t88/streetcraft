import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { presetTheme, viewports } from './support';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const theme of ['light', 'dark'] as const) {
  for (const [name, size] of Object.entries(viewports)) {
    test(`has no axe violations: ${theme} theme, ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await presetTheme(page, theme);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const results = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        .analyze();

      expect(results.violations).toEqual([]);
      // Guard against a vacuous scan: axe must have actually checked rules.
      expect(results.passes.length).toBeGreaterThan(5);
    });
  }
}

test('has no axe violations while a control shows its keyboard focus ring', async ({
  page,
}) => {
  await presetTheme(page, 'light');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('input[type="radio"]:focus-visible')).toHaveCount(
    1,
  );

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  expect(results.violations).toEqual([]);
});

test('axe detects an unlabeled input, proving the scan can fail (D-47)', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => {
    const input = document.createElement('input');
    input.type = 'text';
    document.querySelector('main')?.append(input);
  });

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  expect(results.violations.map((violation) => violation.id)).toContain(
    'label',
  );
});
