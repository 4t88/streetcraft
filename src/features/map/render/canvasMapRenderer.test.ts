import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canvasSupport, fakeContextOf } from '../../../test/fakeCanvasContext';
import { createCanvasMapRenderer } from './canvasMapRenderer';
import type { MapFrame } from './MapRenderer';

const frame: MapFrame = {
  camera: { centerX: 0, centerY: 0, zoom: 1 },
  viewport: { width: 400, height: 200 },
  colors: {
    background: 'rgb(1, 2, 3)',
    gridMinor: 'rgb(4, 5, 6)',
    gridMajor: 'rgb(7, 8, 9)',
  },
};

function setup(restoreTimeoutMs = 1000) {
  const canvas = document.createElement('canvas');
  const onStatusChange = vi.fn();
  const renderer = createCanvasMapRenderer(canvas, {
    onStatusChange,
    restoreTimeoutMs,
  });
  return { canvas, renderer, onStatusChange };
}

describe('canvas map renderer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('sizes the canvas by the capped drawing ratio', () => {
    const { canvas, renderer } = setup();
    renderer.resize({ width: 400, height: 200 }, 2);
    expect([canvas.width, canvas.height]).toEqual([800, 400]);
    expect(renderer.drawingRatio).toBe(2);

    renderer.resize({ width: 1920, height: 1080 }, 2);
    expect(renderer.drawingRatio).toBeLessThan(2);
    expect(canvas.width * canvas.height).toBeLessThanOrEqual(4_500_000);
  });

  it('fills the background and draws the grid in canvas pixels', () => {
    const { canvas, renderer } = setup();
    renderer.resize(frame.viewport, 1);
    renderer.render(frame);
    const calls = fakeContextOf(canvas).calls;
    expect(calls).toContainEqual(['set:fillStyle', 'rgb(1, 2, 3)']);
    expect(calls).toContainEqual(['fillRect', 0, 0, 400, 200]);
    expect(calls).toContainEqual(['set:strokeStyle', 'rgb(4, 5, 6)']);
    expect(calls).toContainEqual(['set:strokeStyle', 'rgb(7, 8, 9)']);
    // A major line at world x = 0 (screen x = 200), drawn on a half pixel.
    expect(calls).toContainEqual(['moveTo', 200.5, 0]);
    expect(calls.filter(([method]) => method === 'stroke')).toHaveLength(2);
  });

  it('reports failure when no 2D context is available', () => {
    canvasSupport.available = false;
    const { renderer } = setup();
    expect(renderer.status).toBe('failed');
    expect(() => {
      renderer.render(frame);
    }).not.toThrow();
  });

  it('shows restoring after a lost context and redraws when it returns', () => {
    const { canvas, renderer, onStatusChange } = setup();
    renderer.resize(frame.viewport, 1);
    renderer.render(frame);
    const context = fakeContextOf(canvas);

    canvas.dispatchEvent(new Event('contextlost', { cancelable: true }));
    expect(renderer.status).toBe('restoring');
    expect(onStatusChange).toHaveBeenLastCalledWith('restoring');

    context.calls.length = 0;
    renderer.render(frame);
    expect(context.calls).toEqual([]); // nothing drawn while lost

    canvas.dispatchEvent(new Event('contextrestored'));
    expect(renderer.status).toBe('ready');
    expect(context.calls).toContainEqual(['fillRect', 0, 0, 400, 200]);
    vi.advanceTimersByTime(5000);
    expect(renderer.status).toBe('ready');
  });

  it('does not cancel the contextlost event, so the browser may restore', () => {
    const { canvas } = setup();
    const event = new Event('contextlost', { cancelable: true });
    canvas.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('fails if the context is not restored in time', () => {
    const { canvas, renderer, onStatusChange } = setup(1000);
    canvas.dispatchEvent(new Event('contextlost'));
    vi.advanceTimersByTime(999);
    expect(renderer.status).toBe('restoring');
    vi.advanceTimersByTime(1);
    expect(renderer.status).toBe('failed');
    expect(onStatusChange).toHaveBeenLastCalledWith('failed');
  });

  it('detects a silently lost context when asked to check', () => {
    const { canvas, renderer } = setup();
    fakeContextOf(canvas).lost = true;
    renderer.checkContext();
    expect(renderer.status).toBe('restoring');
  });

  it('stops listening and reporting after dispose', () => {
    const { canvas, renderer, onStatusChange } = setup();
    renderer.dispose();
    canvas.dispatchEvent(new Event('contextlost'));
    vi.advanceTimersByTime(10_000);
    expect(onStatusChange).not.toHaveBeenCalled();
  });
});
