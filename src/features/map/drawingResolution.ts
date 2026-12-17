import {
  MAX_DRAWING_PIXELS,
  MAX_DRAWING_RATIO,
  MIN_DRAWING_RATIO,
} from './mapConfig';

/**
 * Canvas pixels per CSS pixel (D-55): the smallest of the device pixel ratio,
 * MAX_DRAWING_RATIO, and the ratio that keeps the canvas at or below
 * MAX_DRAWING_PIXELS. Large high-DPI screens are drawn slightly softer
 * instead of more slowly.
 */
export function drawingRatio(
  devicePixelRatio: number,
  cssWidth: number,
  cssHeight: number,
): number {
  const deviceRatio =
    Number.isFinite(devicePixelRatio) && devicePixelRatio > 0
      ? devicePixelRatio
      : 1;
  const area = cssWidth * cssHeight;
  const byPixelBudget =
    area > 0 ? Math.sqrt(MAX_DRAWING_PIXELS / area) : MAX_DRAWING_RATIO;
  return Math.max(
    MIN_DRAWING_RATIO,
    Math.min(deviceRatio, MAX_DRAWING_RATIO, byPixelBudget),
  );
}

/** The canvas backing-store size for a CSS size at a drawing ratio. */
export function backingSize(
  cssWidth: number,
  cssHeight: number,
  ratio: number,
): { width: number; height: number } {
  return {
    width: Math.max(1, Math.floor(cssWidth * ratio)),
    height: Math.max(1, Math.floor(cssHeight * ratio)),
  };
}
