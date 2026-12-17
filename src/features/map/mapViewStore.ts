import {
  panByScreen,
  zoomAt,
  zoomTo,
  type Camera,
  type Point,
  type Viewport,
} from './camera';
import { DEFAULT_ZOOM_PX_PER_M, ZOOM_STEPS_PX_PER_M } from './mapConfig';

export interface MapViewState {
  readonly camera: Camera;
  readonly viewport: Viewport;
}

/**
 * Camera and viewport state, outside React. The renderer and input handlers
 * use it directly; React subscribes only for the zoom controls, so panning
 * never re-renders components.
 */
export interface MapViewStore {
  getState: () => MapViewState;
  /** Subscribes to state changes. Returns an unsubscribe function. */
  subscribe: (listener: () => void) => () => void;
  setViewport: (viewport: Viewport) => void;
  panByScreen: (dx: number, dy: number) => void;
  zoomAtScreen: (anchor: Point, factor: number) => void;
  /** Moves to the next zoom step in or out, anchored at the viewport center. */
  zoomStep: (direction: 1 | -1) => void;
  reset: () => void;
}

export const INITIAL_CAMERA: Camera = {
  centerX: 0,
  centerY: 0,
  zoom: DEFAULT_ZOOM_PX_PER_M,
};

/** Relative tolerance so a zoom that is already on a step counts as on it. */
const STEP_TOLERANCE = 1e-6;

export function nextZoomStep(zoom: number, direction: 1 | -1): number {
  if (direction === 1) {
    return (
      ZOOM_STEPS_PX_PER_M.find((step) => step > zoom * (1 + STEP_TOLERANCE)) ??
      zoom
    );
  }
  return (
    ZOOM_STEPS_PX_PER_M.findLast(
      (step) => step < zoom * (1 - STEP_TOLERANCE),
    ) ?? zoom
  );
}

/** The zoom as shown to the user: 100% at the default zoom. */
export function zoomPercent(zoom: number): number {
  return Math.round((zoom / DEFAULT_ZOOM_PX_PER_M) * 100);
}

export function createMapViewStore(
  initialViewport: Viewport = { width: 0, height: 0 },
): MapViewStore {
  let state: MapViewState = {
    camera: INITIAL_CAMERA,
    viewport: initialViewport,
  };
  const listeners = new Set<() => void>();

  function update(next: MapViewState): void {
    if (
      next.camera === state.camera &&
      next.viewport.width === state.viewport.width &&
      next.viewport.height === state.viewport.height
    ) {
      return;
    }
    state = next;
    listeners.forEach((listener) => {
      listener();
    });
  }

  function setCamera(camera: Camera): void {
    const current = state.camera;
    if (
      camera.centerX === current.centerX &&
      camera.centerY === current.centerY &&
      camera.zoom === current.zoom
    ) {
      return;
    }
    update({ ...state, camera });
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setViewport(viewport) {
      // The camera center stays at the viewport center, so resizing keeps it.
      update({ ...state, viewport });
    },
    panByScreen(dx, dy) {
      setCamera(panByScreen(state.camera, dx, dy));
    },
    zoomAtScreen(anchor, factor) {
      setCamera(zoomAt(state.camera, state.viewport, anchor, factor));
    },
    zoomStep(direction) {
      setCamera(
        zoomTo(state.camera, nextZoomStep(state.camera.zoom, direction)),
      );
    },
    reset() {
      setCamera(INITIAL_CAMERA);
    },
  };
}
