import type { Point } from '../camera';
import type { MapViewStore } from '../mapViewStore';
import {
  arrowKeyAction,
  isTextEntryTarget,
  spaceActivates,
  zoomKeyAction,
  type KeyboardMapAction,
} from './keyboardActions';
import { PanZoomGesture } from './panZoomGesture';
import { wheelZoomFactor } from './wheelZoom';

export interface MapInputOptions {
  /**
   * Whether a plain left-button drag pans. True in Phase 03, which has no
   * editing tools; Phase 04 gives left-drag to the active tool (D-57).
   */
  readonly leftDragPans: boolean;
}

const MOUSE_LEFT = 0;
const MOUSE_MIDDLE = 1;

function applyKeyAction(store: MapViewStore, action: KeyboardMapAction): void {
  if (action.kind === 'pan') store.panByScreen(action.dx, action.dy);
  else store.zoomStep(action.direction);
}

/**
 * Connects pointer, wheel, and keyboard input on the map surface to the view
 * store (D-17, D-57). Returns a function that removes every listener.
 */
export function attachMapInput(
  surface: HTMLElement,
  store: MapViewStore,
  options: MapInputOptions,
): () => void {
  const view = surface.ownerDocument.defaultView ?? window;
  const gesture = new PanZoomGesture();
  let spaceHeld = false;

  function localPoint(event: { clientX: number; clientY: number }): Point {
    const rect = surface.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function updateCursor(): void {
    surface.style.cursor =
      gesture.activePointerCount > 0
        ? 'grabbing'
        : spaceHeld || options.leftDragPans
          ? 'grab'
          : '';
  }

  function startsPan(event: PointerEvent): boolean {
    if (event.pointerType === 'touch') return true;
    if (event.button === MOUSE_MIDDLE) return true;
    return event.button === MOUSE_LEFT && (spaceHeld || options.leftDragPans);
  }

  function onPointerDown(event: PointerEvent): void {
    if (!startsPan(event)) return;
    if (!gesture.down(event.pointerId, localPoint(event))) return;
    // Prevents middle-button autoscroll and text selection while dragging.
    event.preventDefault();
    surface.focus({ preventScroll: true });
    try {
      surface.setPointerCapture(event.pointerId);
    } catch {
      // The pointer may already be gone; the gesture still ends on pointerup.
    }
    updateCursor();
  }

  function onPointerMove(event: PointerEvent): void {
    if (!gesture.has(event.pointerId)) return;
    const change = gesture.move(event.pointerId, localPoint(event));
    if (!change) return;
    store.panByScreen(change.dx, change.dy);
    if (change.kind === 'pinch')
      store.zoomAtScreen(change.anchor, change.factor);
  }

  function onPointerEnd(event: PointerEvent): void {
    if (!gesture.has(event.pointerId)) return;
    gesture.up(event.pointerId);
    updateCursor();
  }

  function onWheel(event: WheelEvent): void {
    event.preventDefault();
    store.zoomAtScreen(localPoint(event), wheelZoomFactor(event));
  }

  function onSurfaceKeyDown(event: KeyboardEvent): void {
    const action = arrowKeyAction(event);
    if (!action) return;
    event.preventDefault();
    applyKeyAction(store, action);
  }

  function onWindowKeyDown(event: KeyboardEvent): void {
    if (event.key === ' ') {
      if (event.target === surface) event.preventDefault();
      if (!spaceActivates(event.target) && !spaceHeld) {
        spaceHeld = true;
        updateCursor();
      }
      return;
    }
    if (isTextEntryTarget(event.target)) return;
    const action = zoomKeyAction(event);
    if (!action) return;
    event.preventDefault();
    applyKeyAction(store, action);
  }

  function onWindowKeyUp(event: KeyboardEvent): void {
    if (event.key === ' ' && spaceHeld) {
      spaceHeld = false;
      updateCursor();
    }
  }

  function onWindowBlur(): void {
    spaceHeld = false;
    gesture.clear();
    updateCursor();
  }

  surface.addEventListener('pointerdown', onPointerDown);
  surface.addEventListener('pointermove', onPointerMove);
  surface.addEventListener('pointerup', onPointerEnd);
  surface.addEventListener('pointercancel', onPointerEnd);
  surface.addEventListener('lostpointercapture', onPointerEnd);
  surface.addEventListener('wheel', onWheel, { passive: false });
  surface.addEventListener('keydown', onSurfaceKeyDown);
  view.addEventListener('keydown', onWindowKeyDown);
  view.addEventListener('keyup', onWindowKeyUp);
  view.addEventListener('blur', onWindowBlur);
  updateCursor();

  return () => {
    surface.removeEventListener('pointerdown', onPointerDown);
    surface.removeEventListener('pointermove', onPointerMove);
    surface.removeEventListener('pointerup', onPointerEnd);
    surface.removeEventListener('pointercancel', onPointerEnd);
    surface.removeEventListener('lostpointercapture', onPointerEnd);
    surface.removeEventListener('wheel', onWheel);
    surface.removeEventListener('keydown', onSurfaceKeyDown);
    view.removeEventListener('keydown', onWindowKeyDown);
    view.removeEventListener('keyup', onWindowKeyUp);
    view.removeEventListener('blur', onWindowBlur);
    surface.style.cursor = '';
  };
}
