import { describe, expect, it } from 'vitest';
import { backingSize, drawingRatio } from './drawingResolution';
import { MAX_DRAWING_PIXELS, MAX_DRAWING_RATIO } from './mapConfig';

describe('drawingRatio (D-55)', () => {
  it('uses the device pixel ratio on ordinary screens', () => {
    expect(drawingRatio(1, 1920, 1080)).toBe(1);
    // iPad Air-class tablet: 1180 x 820 CSS pixels at 2x is within budget.
    expect(drawingRatio(2, 1180, 820)).toBe(2);
  });

  it('never exceeds the maximum ratio', () => {
    expect(drawingRatio(3, 390, 844)).toBe(MAX_DRAWING_RATIO);
  });

  it('caps the canvas at the pixel budget on large high-DPI screens', () => {
    const ratio = drawingRatio(2, 1920, 1080);
    expect(ratio).toBeLessThan(2);
    const size = backingSize(1920, 1080, ratio);
    expect(size.width * size.height).toBeLessThanOrEqual(MAX_DRAWING_PIXELS);
    expect(size.width * size.height).toBeGreaterThan(MAX_DRAWING_PIXELS * 0.99);
  });

  it('treats an invalid device pixel ratio as 1', () => {
    expect(drawingRatio(0, 800, 600)).toBe(1);
    expect(drawingRatio(Number.NaN, 800, 600)).toBe(1);
  });

  it('handles an empty viewport', () => {
    expect(drawingRatio(2, 0, 0)).toBe(2);
    expect(backingSize(0, 0, 2)).toEqual({ width: 1, height: 1 });
  });
});
