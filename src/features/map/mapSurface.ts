import { attachMapInput } from './input/attachMapInput';
import type { MapViewStore } from './mapViewStore';
import type { MapRenderer } from './render/MapRenderer';
import {
  createDocumentColorResolver,
  readMapColors,
  type MapColors,
} from './render/mapColors';

export interface MapSurfaceOptions {
  readonly canvas: HTMLCanvasElement;
  readonly store: MapViewStore;
  readonly renderer: MapRenderer;
  /** Defaults to resolving design tokens through the canvas's document. */
  readonly readColors?: () => MapColors;
}

export interface MapSurface {
  /** Re-reads theme colors and redraws (call after a theme change). */
  refreshColors(): void;
  dispose(): void;
}

const FORCED_COLORS_QUERY = '(forced-colors: active)';

/**
 * Connects the view store, renderer, and input to a canvas, outside React.
 * Draws on demand, at most once per animation frame, when the camera, size,
 * or colors change. Animation frames pause in hidden tabs, so nothing is drawn
 * while the tab is hidden.
 */
export function mountMapSurface(options: MapSurfaceOptions): MapSurface {
  const { canvas, store, renderer } = options;
  const view = canvas.ownerDocument.defaultView ?? window;
  const doc = canvas.ownerDocument;
  const matchMedia =
    typeof view.matchMedia === 'function' ? view.matchMedia.bind(view) : null;
  const forcedColorsQuery = matchMedia?.(FORCED_COLORS_QUERY) ?? null;
  const readColors =
    options.readColors ??
    (() =>
      readMapColors(
        createDocumentColorResolver(doc),
        forcedColorsQuery?.matches ?? false,
      ));

  let colors = readColors();
  let frameRequest: number | null = null;

  function drawNow(): void {
    frameRequest = null;
    const { camera, viewport } = store.getState();
    if (viewport.width <= 0 || viewport.height <= 0) return;
    renderer.render({ camera, viewport, colors });
    // Lightweight diagnostics for browser tests and debugging.
    canvas.dataset.centerX = camera.centerX.toFixed(3);
    canvas.dataset.centerY = camera.centerY.toFixed(3);
    canvas.dataset.zoom = camera.zoom.toFixed(4);
    canvas.dataset.drawingRatio = renderer.drawingRatio.toFixed(3);
  }

  function invalidate(): void {
    if (frameRequest !== null) return;
    frameRequest = view.requestAnimationFrame(drawNow);
  }

  function measure(): void {
    const rect = canvas.getBoundingClientRect();
    const viewport = { width: rect.width, height: rect.height };
    renderer.resize(viewport, view.devicePixelRatio);
    store.setViewport(viewport);
    // Resizing clears the canvas, so always redraw.
    invalidate();
  }

  // Size changes of the map area.
  let resizeObserver: ResizeObserver | null = null;
  if (typeof view.ResizeObserver === 'function') {
    resizeObserver = new view.ResizeObserver(measure);
    resizeObserver.observe(canvas);
  } else {
    view.addEventListener('resize', measure);
  }

  // Device pixel ratio changes (browser zoom, moving between screens).
  let dprQuery: MediaQueryList | null = null;
  function watchDevicePixelRatio(): void {
    dprQuery?.removeEventListener('change', onDevicePixelRatioChange);
    dprQuery =
      matchMedia?.(`(resolution: ${String(view.devicePixelRatio)}dppx)`) ??
      null;
    dprQuery?.addEventListener('change', onDevicePixelRatioChange);
  }
  function onDevicePixelRatioChange(): void {
    watchDevicePixelRatio();
    measure();
  }
  watchDevicePixelRatio();

  function refreshColors(): void {
    colors = readColors();
    invalidate();
  }
  forcedColorsQuery?.addEventListener('change', refreshColors);

  function onVisibilityChange(): void {
    if (doc.visibilityState !== 'visible') return;
    renderer.checkContext();
    invalidate();
  }
  doc.addEventListener('visibilitychange', onVisibilityChange);

  const unsubscribe = store.subscribe(invalidate);
  const detachInput = attachMapInput(canvas, store, { leftDragPans: true });
  measure();

  return {
    refreshColors,
    dispose() {
      unsubscribe();
      detachInput();
      resizeObserver?.disconnect();
      view.removeEventListener('resize', measure);
      dprQuery?.removeEventListener('change', onDevicePixelRatioChange);
      forcedColorsQuery?.removeEventListener('change', refreshColors);
      doc.removeEventListener('visibilitychange', onVisibilityChange);
      if (frameRequest !== null) view.cancelAnimationFrame(frameRequest);
      renderer.dispose();
    },
  };
}
