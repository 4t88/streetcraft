import { expect, test } from '@playwright/test';
import en from '../src/i18n/locales/en/common.json' with { type: 'json' };

test('production build loads the localized app shell without errors', async ({
  page,
}) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => {
    problems.push(`page error: ${error.message}`);
  });
  page.on('requestfailed', (request) => {
    problems.push(`request failed: ${request.url()}`);
  });

  const response = await page.goto('/');

  expect(response?.ok()).toBe(true);
  await expect(page).toHaveTitle(en.app.documentTitle);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 1, name: en.app.name }),
  ).toBeVisible();
  await expect(
    page.getByRole('application', { name: en.map.surfaceLabel }),
  ).toBeVisible();
  expect(problems).toEqual([]);
});
