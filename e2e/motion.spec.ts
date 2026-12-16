import { expect, test } from '@playwright/test';

const option = 'input[type="radio"] + span';

test('UI transitions are short by default', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  await expect(page.locator(option).first()).toHaveCSS(
    'transition-duration',
    '0.12s',
  );
});

test('respects the operating-system reduced-motion setting (no transitions)', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  for (const element of await page.locator(option).all()) {
    await expect(element).toHaveCSS('transition-duration', '0s');
  }
});
