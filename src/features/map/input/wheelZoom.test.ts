import { describe, expect, it } from 'vitest';
import { wheelZoomFactor } from './wheelZoom';

describe('wheelZoomFactor', () => {
  it('zooms in when scrolling up and out when scrolling down', () => {
    expect(
      wheelZoomFactor({ deltaY: -100, deltaMode: 0, ctrlKey: false }),
    ).toBeGreaterThan(1);
    expect(
      wheelZoomFactor({ deltaY: 100, deltaMode: 0, ctrlKey: false }),
    ).toBeLessThan(1);
    expect(wheelZoomFactor({ deltaY: 0, deltaMode: 0, ctrlKey: false })).toBe(
      1,
    );
  });

  it('is symmetric, so up then down returns to the same zoom', () => {
    const up = wheelZoomFactor({ deltaY: -120, deltaMode: 0, ctrlKey: false });
    const down = wheelZoomFactor({ deltaY: 120, deltaMode: 0, ctrlKey: false });
    expect(up * down).toBeCloseTo(1, 12);
  });

  it('converts line and page deltas to pixels', () => {
    const pixels = wheelZoomFactor({
      deltaY: 48,
      deltaMode: 0,
      ctrlKey: false,
    });
    const lines = wheelZoomFactor({ deltaY: 3, deltaMode: 1, ctrlKey: false });
    expect(lines).toBeCloseTo(pixels, 12);
    expect(
      wheelZoomFactor({ deltaY: 1, deltaMode: 2, ctrlKey: false }),
    ).toBeLessThan(lines);
  });

  it('responds more strongly to trackpad pinch (ctrlKey) deltas', () => {
    const wheel = wheelZoomFactor({
      deltaY: -10,
      deltaMode: 0,
      ctrlKey: false,
    });
    const pinch = wheelZoomFactor({ deltaY: -10, deltaMode: 0, ctrlKey: true });
    expect(pinch).toBeGreaterThan(wheel);
  });
});
