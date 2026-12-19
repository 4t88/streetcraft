import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/**
 * Brand assets must stay byte-for-byte identical to the approved originals:
 * the logo is never modified (D-58), and the Manrope font and its license
 * are kept exactly as published (D-60). Each file is checked twice: on disk
 * in the repository, and as served by the production build.
 */
const assets = [
  {
    name: 'original logo (D-58)',
    servedPath: '/brand/streetcraft-logo.png',
    sha256: '344b9e548dfda6b3c0587dcaf6fa7055c381113455c4721ee71197125b08de13',
  },
  {
    name: 'Manrope Bold, Latin (D-60)',
    servedPath: '/fonts/manrope/manrope-latin-700-normal.woff2',
    sha256: '37385e2895792faf23d0554ef420b2cd06dd043cb455bf63462e292bcd2eac54',
  },
  {
    name: 'Manrope SIL Open Font License (D-60)',
    servedPath: '/fonts/manrope/OFL.txt',
    sha256: '638bcd49dc65d44e9b7c427147ace7929dce7f1b51ea36c841c00c1fd500df21',
  },
] as const;

function sha256(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

for (const asset of assets) {
  test.describe(asset.name, () => {
    test('the repository file matches the approved SHA-256', () => {
      // Resolved from this file's location, so the check works in any
      // checkout and does not depend on Git or on the working directory.
      const file = new URL(`../public${asset.servedPath}`, import.meta.url);

      expect(sha256(readFileSync(file))).toBe(asset.sha256);
    });

    test('the production build serves it unchanged', async ({ request }) => {
      const response = await request.get(asset.servedPath);

      expect(response.ok()).toBe(true);
      expect(sha256(await response.body())).toBe(asset.sha256);
    });
  });
}
