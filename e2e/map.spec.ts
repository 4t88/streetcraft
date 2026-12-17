import { expect, test, type Page } from '@playwright/test';
import en from '../src/i18n/locales/en/common.json' with { type: 'json' };
import { presetTheme, tokenColor, viewports } from './support';

interface CameraReading {
  centerX: number;
  centerY: number;
  zoom: number;
  ratio: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

const surface = (page: Page) =>
  page.getByRole('application', { name: en.map.surfaceLabel });

async function openMap(page: Page): Promise<void> {
  await page.goto('/');
  await expect(surface(page)).toHaveAttribute('data-zoom', /\d/);
}

/** Camera state as drawn, from the canvas diagnostics, plus its CSS box. */
async function readCamera(page: Page): Promise<CameraReading> {
  return surface(page).evaluate((element) => {
    const canvas = element as HTMLCanvasElement;
    const rect = canvas.getBoundingClientRect();
    return {
      centerX: Number(canvas.dataset.centerX),
      centerY: Number(canvas.dataset.centerY),
      zoom: Number(canvas.dataset.zoom),
      ratio: Number(canvas.dataset.drawingRatio),
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  });
}

/** The world point under a page coordinate. */
function worldAt(camera: CameraReading, pageX: number, pageY: number) {
  return {
    x: (pageX - camera.left - camera.width / 2) / camera.zoom + camera.centerX,
    y: (pageY - camera.top - camera.height / 2) / camera.zoom + camera.centerY,
  };
}

/** The drawn rgb() color at a world point, read back from the canvas. */
async function pixelAtWorld(
  page: Page,
  world: { x: number; y: number },
): Promise<string> {
  return surface(page).evaluate((element, point) => {
    const canvas = element as HTMLCanvasElement;
    const zoom = Number(canvas.dataset.zoom);
    const ratio = Number(canvas.dataset.drawingRatio);
    const rect = canvas.getBoundingClientRect();
    const x =
      (point.x - Number(canvas.dataset.centerX)) * zoom + rect.width / 2;
    const y =
      (point.y - Number(canvas.dataset.centerY)) * zoom + rect.height / 2;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No 2D context.');
    const [r, g, b] = context.getImageData(
      Math.floor(x * ratio),
      Math.floor(y * ratio),
      1,
      1,
    ).data;
    return `rgb(${String(r)}, ${String(g)}, ${String(b)})`;
  }, world);
}

const zoomReadout = (page: Page) =>
  page.getByRole('status', { name: en.map.zoomLevel });

test.describe('map canvas', () => {
  test.use({ viewport: viewports.desktop });

  test('fills the map area with a sharp canvas', async ({ page }) => {
    await openMap(page);
    const camera = await readCamera(page);
    const region = await page
      .getByRole('region', { name: en.map.title })
      .boundingBox();
    if (!region) throw new Error('Map region is missing.');
    expect(camera.width).toBeGreaterThanOrEqual(region.width - 2);
    expect(camera.height).toBeGreaterThanOrEqual(region.height - 2);
    const backing = await surface(page).evaluate((element) => [
      (element as HTMLCanvasElement).width,
      (element as HTMLCanvasElement).height,
    ]);
    expect(backing).toEqual([
      Math.floor(camera.width * camera.ratio),
      Math.floor(camera.height * camera.ratio),
    ]);
    await expect(zoomReadout(page)).toHaveText('100%');
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`draws the map-bg token and a grid in the ${theme} theme`, async ({
      page,
    }) => {
      await presetTheme(page, theme);
      await openMap(page);
      // Between grid lines: the background. On a major line: the grid color.
      expect(await pixelAtWorld(page, { x: 5, y: 5 })).toBe(
        await tokenColor(page, '--color-map-bg'),
      );
      expect(await pixelAtWorld(page, { x: 0, y: 5 })).toBe(
        await tokenColor(page, '--color-map-grid-major'),
      );
      expect(await pixelAtWorld(page, { x: 10, y: 5 })).toBe(
        await tokenColor(page, '--color-map-grid'),
      );
    });
  }

  test('uses system colors in forced-colors mode', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await openMap(page);
    const canvasColor = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.setProperty('forced-color-adjust', 'none');
      probe.style.color = 'Canvas';
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });
    await expect
      .poll(() => pixelAtWorld(page, { x: 5, y: 5 }))
      .toBe(canvasColor);
  });

  test('redraws in the new colors when the theme changes', async ({ page }) => {
    await presetTheme(page, 'light');
    await openMap(page);
    await page.getByText(en.theme.dark, { exact: true }).click();
    const darkBackground = await tokenColor(page, '--color-map-bg');
    await expect
      .poll(() => pixelAtWorld(page, { x: 5, y: 5 }))
      .toBe(darkBackground);
  });

  test('wheel zoom keeps the world point under the pointer fixed', async ({
    page,
  }) => {
    await openMap(page);
    const start = await readCamera(page);
    const pointer = { x: start.left + 180, y: start.top + 140 };
    const before = worldAt(start, pointer.x, pointer.y);

    await page.mouse.move(pointer.x, pointer.y);
    await page.mouse.wheel(0, -300);
    await expect
      .poll(async () => (await readCamera(page)).zoom)
      .toBeGreaterThan(start.zoom);

    const after = worldAt(await readCamera(page), pointer.x, pointer.y);
    expect(after.x).toBeCloseTo(before.x, 1);
    expect(after.y).toBeCloseTo(before.y, 1);
  });

  for (const [name, button, holdSpace] of [
    ['left drag', 'left', false],
    ['Space + drag', 'left', true],
    ['middle drag', 'middle', false],
  ] as const) {
    test(`pans with ${name}`, async ({ page }) => {
      await openMap(page);
      const start = await readCamera(page);
      const from = { x: start.left + 300, y: start.top + 300 };
      await surface(page).focus();
      if (holdSpace) await page.keyboard.down(' ');
      await page.mouse.move(from.x, from.y);
      await page.mouse.down({ button });
      await page.mouse.move(from.x + 100, from.y - 60, { steps: 5 });
      await page.mouse.up({ button });
      if (holdSpace) await page.keyboard.up(' ');

      await expect
        .poll(async () => (await readCamera(page)).centerX)
        .toBeCloseTo(start.centerX - 100 / start.zoom, 2);
      expect((await readCamera(page)).centerY).toBeCloseTo(
        start.centerY + 60 / start.zoom,
        2,
      );
    });
  }

  test('Space on the focused map does not scroll the page', async ({
    page,
  }) => {
    await openMap(page);
    await surface(page).focus();
    await page.keyboard.press(' ');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('zooms with + and - and pans with the arrow keys', async ({ page }) => {
    await openMap(page);
    await surface(page).focus();
    await page.keyboard.press('+');
    await expect(zoomReadout(page)).toHaveText('150%');
    await page.keyboard.press('-');
    await page.keyboard.press('-');
    await expect(zoomReadout(page)).toHaveText('75%');
    await page.keyboard.press('+');

    const before = await readCamera(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await expect
      .poll(async () => (await readCamera(page)).centerX)
      .toBeCloseTo(before.centerX + 80 / before.zoom, 2);
    expect((await readCamera(page)).centerY).toBeCloseTo(
      before.centerY + 80 / before.zoom,
      2,
    );
  });

  test('the map is reachable with Tab and shows a focus ring', async ({
    page,
  }) => {
    await openMap(page);
    // Theme radio group first, then the map.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(surface(page)).toBeFocused();
    await expect(surface(page)).toHaveCSS('outline-style', 'solid');
  });

  test('zoom buttons and reset view work and update the readout', async ({
    page,
  }) => {
    await openMap(page);
    const reset = page.getByRole('button', { name: en.map.resetView });
    await expect(reset).toBeDisabled();
    await page.getByRole('button', { name: en.map.zoomIn }).click();
    await page.getByRole('button', { name: en.map.zoomIn }).click();
    await expect(zoomReadout(page)).toHaveText('200%');
    await reset.click();
    await expect(zoomReadout(page)).toHaveText('100%');
    const camera = await readCamera(page);
    expect([camera.centerX, camera.centerY, camera.zoom]).toEqual([0, 0, 2]);
  });

  test('keeps the center and resizes the canvas with the window', async ({
    page,
  }) => {
    await openMap(page);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowLeft');
    const before = await readCamera(page);

    await page.setViewportSize({ width: 900, height: 700 });
    await expect
      .poll(async () => (await readCamera(page)).width)
      .toBeLessThan(before.width);
    const after = await readCamera(page);
    expect([after.centerX, after.centerY]).toEqual([
      before.centerX,
      before.centerY,
    ]);
    const backingWidth = await surface(page).evaluate(
      (element) => (element as HTMLCanvasElement).width,
    );
    expect(backingWidth).toBe(Math.floor(after.width * after.ratio));
  });
});

test.describe('drawing resolution cap (D-55)', () => {
  test.use({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });

  test('stays within the pixel budget on a large high-DPI screen', async ({
    page,
  }) => {
    await openMap(page);
    const camera = await readCamera(page);
    const backing = await surface(page).evaluate(
      (element) =>
        (element as HTMLCanvasElement).width *
        (element as HTMLCanvasElement).height,
    );
    expect(camera.ratio).toBeLessThan(2);
    expect(camera.ratio).toBeGreaterThan(1);
    expect(backing).toBeLessThanOrEqual(4_500_000);
  });
});

test.describe('tablet-class high-DPI screen', () => {
  test.use({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });

  test('draws at the full device pixel ratio', async ({ page }) => {
    await openMap(page);
    expect((await readCamera(page)).ratio).toBe(2);
  });
});

test.describe('touch navigation on mobile (view-only, D-20)', () => {
  test.use({ viewport: viewports.mobile, hasTouch: true, isMobile: true });

  type TouchType = 'touchStart' | 'touchMove' | 'touchEnd';
  type TouchPoint = { x: number; y: number; id: number };

  /** Sends raw touch events through one DevTools session, which keeps touch state. */
  async function touchSender(page: Page) {
    const cdp = await page.context().newCDPSession(page);
    return (type: TouchType, points: TouchPoint[]) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  }

  test('one finger pans and two fingers pinch-zoom', async ({ page }) => {
    await openMap(page);
    const touch = await touchSender(page);
    const start = await readCamera(page);
    const cx = start.left + start.width / 2;
    const cy = start.top + start.height / 2;

    await touch('touchStart', [{ x: cx, y: cy, id: 1 }]);
    await touch('touchMove', [{ x: cx + 40, y: cy, id: 1 }]);
    await touch('touchMove', [{ x: cx + 80, y: cy, id: 1 }]);
    await touch('touchEnd', []);
    await expect
      .poll(async () => (await readCamera(page)).centerX)
      .toBeCloseTo(start.centerX - 80 / start.zoom, 1);

    await touch('touchStart', [
      { x: cx - 50, y: cy, id: 1 },
      { x: cx + 50, y: cy, id: 2 },
    ]);
    await touch('touchMove', [
      { x: cx - 75, y: cy, id: 1 },
      { x: cx + 75, y: cy, id: 2 },
    ]);
    await touch('touchMove', [
      { x: cx - 100, y: cy, id: 1 },
      { x: cx + 100, y: cy, id: 2 },
    ]);
    await touch('touchEnd', []);
    await expect
      .poll(async () => (await readCamera(page)).zoom)
      .toBeCloseTo(start.zoom * 2, 1);
  });
});

test.describe('failure states (best-effort recovery, D-55)', () => {
  test.use({ viewport: viewports.desktop });

  test('shows a notice while the context is lost and redraws when restored', async ({
    page,
  }) => {
    await openMap(page);
    await surface(page).evaluate((element) =>
      element.dispatchEvent(new Event('contextlost', { cancelable: true })),
    );
    await expect(page.getByText(en.map.restoring)).toBeVisible();
    await surface(page).evaluate((element) =>
      element.dispatchEvent(new Event('contextrestored')),
    );
    await expect(page.getByText(en.map.restoring)).toBeHidden();
    expect(await pixelAtWorld(page, { x: 5, y: 5 })).toBe(
      await tokenColor(page, '--color-map-bg'),
    );
  });

  test('shows the error if the context does not come back', async ({
    page,
  }) => {
    await openMap(page);
    await surface(page).evaluate((element) =>
      element.dispatchEvent(new Event('contextlost', { cancelable: true })),
    );
    await expect(page.getByRole('alert')).toContainText(en.map.failedTitle, {
      timeout: 10_000,
    });
    await page.getByRole('button', { name: en.map.retry }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(surface(page)).toHaveAttribute('data-zoom', /\d/);
  });

  test('shows a translated error with a working retry when the browser cannot draw', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      // Saved to be called with an explicit `this` through apply() below.
      // eslint-disable-next-line @typescript-eslint/unbound-method
      const original = HTMLCanvasElement.prototype.getContext;
      Object.assign(window, { __blockCanvas: true });
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        ...args: Parameters<typeof original>
      ) {
        if ((window as unknown as { __blockCanvas: boolean }).__blockCanvas)
          return null;
        return original.apply(this, args);
      } as typeof original;
    });
    await page.goto('/');

    const alert = page.getByRole('alert');
    await expect(alert).toContainText(en.map.failedTitle);
    await expect(alert).toContainText(en.map.failedBody);
    for (const name of [en.map.zoomIn, en.map.zoomOut, en.map.resetView]) {
      await expect(page.getByRole('button', { name })).toBeDisabled();
    }

    await page.evaluate(() => {
      Object.assign(window, { __blockCanvas: false });
    });
    await page.getByRole('button', { name: en.map.retry }).click();
    await expect(alert).toHaveCount(0);
    await expect(surface(page)).toHaveAttribute('data-zoom', /\d/);
    await expect(
      page.getByRole('button', { name: en.map.zoomIn }),
    ).toBeEnabled();
  });
});
