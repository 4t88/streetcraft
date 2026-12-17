import { afterEach, describe, expect, it } from 'vitest';
import { screenToWorld } from '../camera';
import { KEYBOARD_PAN_STEP_PX } from '../mapConfig';
import { createMapViewStore } from '../mapViewStore';
import { attachMapInput } from './attachMapInput';

const viewport = { width: 400, height: 300 };
let detach: (() => void) | null = null;

function setup(leftDragPans = true) {
  const surface = document.createElement('canvas');
  surface.tabIndex = 0;
  document.body.append(surface);
  surface.getBoundingClientRect = () =>
    new DOMRect(10, 20, viewport.width, viewport.height);
  surface.setPointerCapture = () => undefined;
  const store = createMapViewStore(viewport);
  detach = attachMapInput(surface, store, { leftDragPans });
  return { surface, store };
}

function pointer(type: string, init: PointerEventInit) {
  return new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    pointerType: 'mouse',
    ...init,
  });
}

afterEach(() => {
  detach?.();
  detach = null;
  document.body.innerHTML = '';
});

describe('attachMapInput', () => {
  it('pans with a left-button drag while left-drag pans (Phase 03)', () => {
    const { surface, store } = setup();
    surface.dispatchEvent(
      pointer('pointerdown', { button: 0, clientX: 100, clientY: 100 }),
    );
    surface.dispatchEvent(
      pointer('pointermove', { clientX: 140, clientY: 90 }),
    );
    surface.dispatchEvent(pointer('pointerup', { clientX: 140, clientY: 90 }));
    const { camera } = store.getState();
    expect(camera.centerX).toBeCloseTo(-40 / camera.zoom);
    expect(camera.centerY).toBeCloseTo(10 / camera.zoom);
    expect(document.activeElement).toBe(surface);
  });

  it('pans with Space + left drag and middle drag when left-drag does not pan', () => {
    const { surface, store } = setup(false);
    surface.dispatchEvent(
      pointer('pointerdown', { button: 0, clientX: 0, clientY: 0 }),
    );
    surface.dispatchEvent(pointer('pointermove', { clientX: 50, clientY: 0 }));
    expect(store.getState().camera.centerX).toBe(0);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    surface.dispatchEvent(
      pointer('pointerdown', {
        button: 0,
        pointerId: 2,
        clientX: 0,
        clientY: 0,
      }),
    );
    surface.dispatchEvent(
      pointer('pointermove', { pointerId: 2, clientX: 20, clientY: 0 }),
    );
    surface.dispatchEvent(pointer('pointerup', { pointerId: 2 }));
    window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));
    const afterSpace = store.getState().camera.centerX;
    expect(afterSpace).toBeLessThan(0);

    surface.dispatchEvent(
      pointer('pointerdown', {
        button: 1,
        pointerId: 3,
        clientX: 0,
        clientY: 0,
      }),
    );
    surface.dispatchEvent(
      pointer('pointermove', { pointerId: 3, clientX: 20, clientY: 0 }),
    );
    expect(store.getState().camera.centerX).toBeLessThan(afterSpace);
  });

  it('zooms with the wheel around the pointer', () => {
    const { surface, store } = setup();
    const anchor = { x: 50, y: 60 };
    const before = screenToWorld(store.getState().camera, viewport, anchor);
    const event = new WheelEvent('wheel', {
      deltaY: -100,
      clientX: 60,
      clientY: 80,
      cancelable: true,
    });
    surface.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    const camera = store.getState().camera;
    expect(camera.zoom).toBeGreaterThan(2);
    const after = screenToWorld(camera, viewport, anchor);
    expect(after.x).toBeCloseTo(before.x, 9);
    expect(after.y).toBeCloseTo(before.y, 9);
  });

  it('pans with arrow keys when the map has focus', () => {
    const { surface, store } = setup();
    surface.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(store.getState().camera.centerX).toBeCloseTo(
      KEYBOARD_PAN_STEP_PX / 2,
    );
  });

  it('zooms with + and - except while typing in a text field', () => {
    const { store } = setup();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }));
    expect(store.getState().camera.zoom).toBe(3);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '-' }));
    expect(store.getState().camera.zoom).toBe(2);

    const field = document.createElement('input');
    document.body.append(field);
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: '+', bubbles: true }),
    );
    expect(store.getState().camera.zoom).toBe(2);
  });

  it('removes its listeners when detached', () => {
    const { surface, store } = setup();
    detach?.();
    detach = null;
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }));
    surface.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    expect(store.getState().camera.zoom).toBe(2);
  });
});
