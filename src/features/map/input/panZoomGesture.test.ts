import { describe, expect, it } from 'vitest';
import { PanZoomGesture } from './panZoomGesture';

describe('PanZoomGesture', () => {
  it('pans with one pointer', () => {
    const gesture = new PanZoomGesture();
    gesture.down(1, { x: 10, y: 10 });
    expect(gesture.move(1, { x: 25, y: 5 })).toEqual({
      kind: 'pan',
      dx: 15,
      dy: -5,
    });
    expect(gesture.move(1, { x: 25, y: 5 })).toBeNull();
  });

  it('ignores pointers it does not track', () => {
    const gesture = new PanZoomGesture();
    expect(gesture.move(7, { x: 1, y: 1 })).toBeNull();
  });

  it('pinches with two pointers around their midpoint', () => {
    const gesture = new PanZoomGesture();
    gesture.down(1, { x: 100, y: 100 });
    gesture.down(2, { x: 200, y: 100 });
    const change = gesture.move(2, { x: 300, y: 100 });
    expect(change).toEqual({
      kind: 'pinch',
      dx: 50,
      dy: 0,
      anchor: { x: 200, y: 100 },
      factor: 2,
    });
  });

  it('continues panning without a jump when one of two pointers lifts', () => {
    const gesture = new PanZoomGesture();
    gesture.down(1, { x: 0, y: 0 });
    gesture.down(2, { x: 50, y: 0 });
    gesture.up(2);
    expect(gesture.move(1, { x: 3, y: 4 })).toEqual({
      kind: 'pan',
      dx: 3,
      dy: 4,
    });
  });

  it('tracks at most two pointers', () => {
    const gesture = new PanZoomGesture();
    expect(gesture.down(1, { x: 0, y: 0 })).toBe(true);
    expect(gesture.down(2, { x: 1, y: 0 })).toBe(true);
    expect(gesture.down(3, { x: 2, y: 0 })).toBe(false);
    expect(gesture.activePointerCount).toBe(2);
    gesture.clear();
    expect(gesture.activePointerCount).toBe(0);
  });

  it('treats coincident pointers as no zoom change', () => {
    const gesture = new PanZoomGesture();
    gesture.down(1, { x: 5, y: 5 });
    gesture.down(2, { x: 5, y: 5 });
    const change = gesture.move(2, { x: 15, y: 5 });
    expect(change?.kind === 'pinch' ? change.factor : null).toBe(1);
  });
});
