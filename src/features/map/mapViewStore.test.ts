import { describe, expect, it, vi } from 'vitest';
import { screenToWorld } from './camera';
import { DEFAULT_ZOOM_PX_PER_M, ZOOM_STEPS_PX_PER_M } from './mapConfig';
import {
  createMapViewStore,
  INITIAL_CAMERA,
  nextZoomStep,
  zoomPercent,
} from './mapViewStore';

const viewport = { width: 1000, height: 600 };

describe('map view store', () => {
  it('starts at the origin at the default zoom', () => {
    const store = createMapViewStore(viewport);
    expect(store.getState().camera).toEqual({
      centerX: 0,
      centerY: 0,
      zoom: DEFAULT_ZOOM_PX_PER_M,
    });
  });

  it('notifies subscribers on change and not on no-op updates', () => {
    const store = createMapViewStore(viewport);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.panByScreen(0, 0);
    store.setViewport({ ...viewport });
    expect(listener).not.toHaveBeenCalled();

    store.panByScreen(10, 0);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.panByScreen(10, 0);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('zooms at a screen anchor', () => {
    const store = createMapViewStore(viewport);
    const anchor = { x: 120, y: 480 };
    const before = screenToWorld(store.getState().camera, viewport, anchor);
    store.zoomAtScreen(anchor, 1.3);
    const after = screenToWorld(store.getState().camera, viewport, anchor);
    expect(after.x).toBeCloseTo(before.x, 9);
    expect(after.y).toBeCloseTo(before.y, 9);
  });

  it('steps through the zoom levels and stops at the ends', () => {
    const store = createMapViewStore(viewport);
    store.panByScreen(100, 0);
    const center = store.getState().camera.centerX;
    const seen: number[] = [];
    for (let i = 0; i < ZOOM_STEPS_PX_PER_M.length; i += 1) {
      store.zoomStep(1);
      seen.push(store.getState().camera.zoom);
    }
    expect(seen.at(-1)).toBe(8);
    expect(seen).toContain(3);
    // Button and key zoom is centered: the center does not move.
    expect(store.getState().camera.centerX).toBe(center);
    for (let i = 0; i < ZOOM_STEPS_PX_PER_M.length + 2; i += 1) {
      store.zoomStep(-1);
    }
    expect(store.getState().camera.zoom).toBe(0.5);
  });

  it('resets to the initial view', () => {
    const store = createMapViewStore(viewport);
    store.panByScreen(300, -200);
    store.zoomStep(1);
    store.reset();
    expect(store.getState().camera).toEqual(INITIAL_CAMERA);
  });

  it('keeps the center when the viewport is resized', () => {
    const store = createMapViewStore(viewport);
    store.panByScreen(40, 40);
    const camera = store.getState().camera;
    store.setViewport({ width: 500, height: 900 });
    expect(store.getState().camera).toBe(camera);
    expect(store.getState().viewport).toEqual({ width: 500, height: 900 });
  });
});

describe('zoom steps and readout', () => {
  it('finds the next step from between steps as well as on a step', () => {
    expect(nextZoomStep(2, 1)).toBe(3);
    expect(nextZoomStep(2, -1)).toBe(1.5);
    expect(nextZoomStep(2.2, 1)).toBe(3);
    expect(nextZoomStep(2.2, -1)).toBe(2);
    expect(nextZoomStep(2 * (1 + 1e-9), 1)).toBe(3);
  });

  it('shows the default zoom as 100%', () => {
    expect(zoomPercent(DEFAULT_ZOOM_PX_PER_M)).toBe(100);
    expect(zoomPercent(0.5)).toBe(25);
    expect(zoomPercent(8)).toBe(400);
    expect(zoomPercent(0.75)).toBe(38);
  });
});
