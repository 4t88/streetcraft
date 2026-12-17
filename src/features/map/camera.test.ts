import { describe, expect, it } from 'vitest';
import {
  clampZoom,
  panByScreen,
  screenToWorld,
  visibleWorldBounds,
  worldToScreen,
  zoomAt,
  type Camera,
  type Viewport,
} from './camera';
import {
  MAX_CENTER_DISTANCE_M,
  MAX_ZOOM_PX_PER_M,
  MIN_ZOOM_PX_PER_M,
} from './mapConfig';

const viewport: Viewport = { width: 1200, height: 800 };
const cameras: Camera[] = [
  { centerX: 0, centerY: 0, zoom: 2 },
  { centerX: 123.4, centerY: -567.8, zoom: 0.5 },
  { centerX: -2500, centerY: 980.25, zoom: 8 },
  { centerX: 3.3, centerY: 7.7, zoom: 1.37 },
];
const screenPoints = [
  { x: 0, y: 0 },
  { x: 600, y: 400 },
  { x: 1199.5, y: 0.25 },
  { x: 37.2, y: 791 },
];

describe('world and screen transforms', () => {
  it('maps the camera center to the viewport center', () => {
    for (const camera of cameras) {
      expect(
        worldToScreen(camera, viewport, {
          x: camera.centerX,
          y: camera.centerY,
        }),
      ).toEqual({ x: 600, y: 400 });
    }
  });

  it.each(cameras)('round-trips screen → world → screen (%o)', (camera) => {
    for (const point of screenPoints) {
      const back = worldToScreen(
        camera,
        viewport,
        screenToWorld(camera, viewport, point),
      );
      expect(back.x).toBeCloseTo(point.x, 9);
      expect(back.y).toBeCloseTo(point.y, 9);
    }
  });

  it('scales screen distances by the zoom (CSS pixels per meter)', () => {
    const camera = { centerX: 0, centerY: 0, zoom: 4 };
    const a = screenToWorld(camera, viewport, { x: 600, y: 400 });
    const b = screenToWorld(camera, viewport, { x: 640, y: 420 });
    expect(b.x - a.x).toBeCloseTo(10);
    expect(b.y - a.y).toBeCloseTo(5);
  });

  it('points y down, like the screen', () => {
    const camera = { centerX: 0, centerY: 0, zoom: 1 };
    expect(worldToScreen(camera, viewport, { x: 0, y: 10 }).y).toBe(410);
  });
});

describe('zoomAt', () => {
  it.each(cameras)(
    'keeps the world point under the anchor fixed (%o)',
    (camera) => {
      for (const anchor of screenPoints) {
        for (const factor of [1.1, 0.8, 1.5, 0.95]) {
          const before = screenToWorld(camera, viewport, anchor);
          const next = zoomAt(camera, viewport, anchor, factor);
          if (next.zoom === camera.zoom) continue; // at a zoom limit
          const after = screenToWorld(next, viewport, anchor);
          expect(after.x).toBeCloseTo(before.x, 9);
          expect(after.y).toBeCloseTo(before.y, 9);
        }
      }
    },
  );

  it('clamps the zoom to the configured range and then keeps the anchor', () => {
    const camera = { centerX: 10, centerY: 20, zoom: 6 };
    const anchor = { x: 100, y: 700 };
    const next = zoomAt(camera, viewport, anchor, 10);
    expect(next.zoom).toBe(MAX_ZOOM_PX_PER_M);
    const before = screenToWorld(camera, viewport, anchor);
    const after = screenToWorld(next, viewport, anchor);
    expect(after.x).toBeCloseTo(before.x, 9);
    expect(after.y).toBeCloseTo(before.y, 9);
    expect(zoomAt(camera, viewport, anchor, 0.001).zoom).toBe(
      MIN_ZOOM_PX_PER_M,
    );
  });

  it('returns the same camera at a limit or for an invalid factor', () => {
    const atMax = { centerX: 0, centerY: 0, zoom: MAX_ZOOM_PX_PER_M };
    expect(zoomAt(atMax, viewport, { x: 5, y: 5 }, 2)).toBe(atMax);
    for (const factor of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(zoomAt(atMax, viewport, { x: 5, y: 5 }, factor)).toBe(atMax);
    }
  });

  it('zooming in and back out by the inverse factor restores the camera', () => {
    const camera = cameras[3] as Camera;
    const anchor = { x: 222, y: 111 };
    const restored = zoomAt(
      zoomAt(camera, viewport, anchor, 1.25),
      viewport,
      anchor,
      1 / 1.25,
    );
    expect(restored.zoom).toBeCloseTo(camera.zoom, 12);
    expect(restored.centerX).toBeCloseTo(camera.centerX, 9);
    expect(restored.centerY).toBeCloseTo(camera.centerY, 9);
  });
});

describe('panByScreen', () => {
  it('moves the content with the pointer', () => {
    const camera = { centerX: 0, centerY: 0, zoom: 2 };
    const point = { x: 50, y: 60 };
    const before = worldToScreen(camera, viewport, point);
    const after = worldToScreen(panByScreen(camera, 30, -20), viewport, point);
    expect(after.x - before.x).toBeCloseTo(30);
    expect(after.y - before.y).toBeCloseTo(-20);
  });

  it('keeps the center within the configured distance of the origin', () => {
    const camera = { centerX: 0, centerY: 0, zoom: MIN_ZOOM_PX_PER_M };
    const far = panByScreen(camera, -1e9, 1e9);
    expect(far.centerX).toBe(MAX_CENTER_DISTANCE_M);
    expect(far.centerY).toBe(-MAX_CENTER_DISTANCE_M);
  });
});

describe('helpers', () => {
  it('clampZoom keeps values in range', () => {
    expect(clampZoom(0.1)).toBe(MIN_ZOOM_PX_PER_M);
    expect(clampZoom(3)).toBe(3);
    expect(clampZoom(100)).toBe(MAX_ZOOM_PX_PER_M);
  });

  it('visibleWorldBounds covers exactly the viewport', () => {
    const camera = { centerX: 100, centerY: 50, zoom: 2 };
    expect(visibleWorldBounds(camera, viewport)).toEqual({
      minX: -200,
      minY: -150,
      maxX: 400,
      maxY: 250,
    });
  });
});
