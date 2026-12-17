import {
  MAX_CENTER_DISTANCE_M,
  MAX_ZOOM_PX_PER_M,
  MIN_ZOOM_PX_PER_M,
} from './mapConfig';

/** A point in world meters or in screen CSS pixels, depending on context. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/**
 * The camera: the world point at the center of the viewport, in meters, and
 * the zoom, in CSS pixels per meter. The y axis points down in both spaces.
 */
export interface Camera {
  readonly centerX: number;
  readonly centerY: number;
  readonly zoom: number;
}

/** The size of the map viewport in CSS pixels. */
export interface Viewport {
  readonly width: number;
  readonly height: number;
}

export interface WorldBounds {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

export function worldToScreen(
  camera: Camera,
  viewport: Viewport,
  world: Point,
): Point {
  return {
    x: (world.x - camera.centerX) * camera.zoom + viewport.width / 2,
    y: (world.y - camera.centerY) * camera.zoom + viewport.height / 2,
  };
}

export function screenToWorld(
  camera: Camera,
  viewport: Viewport,
  screen: Point,
): Point {
  return {
    x: (screen.x - viewport.width / 2) / camera.zoom + camera.centerX,
    y: (screen.y - viewport.height / 2) / camera.zoom + camera.centerY,
  };
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM_PX_PER_M, Math.max(MIN_ZOOM_PX_PER_M, zoom));
}

function clampCenter(value: number): number {
  return Math.min(
    MAX_CENTER_DISTANCE_M,
    Math.max(-MAX_CENTER_DISTANCE_M, value),
  );
}

/** Moves the map content by a screen distance, as when dragging it. */
export function panByScreen(camera: Camera, dx: number, dy: number): Camera {
  return {
    ...camera,
    centerX: clampCenter(camera.centerX - dx / camera.zoom),
    centerY: clampCenter(camera.centerY - dy / camera.zoom),
  };
}

/**
 * Multiplies the zoom by a factor while keeping the world point under the
 * screen anchor in place (unless the zoom or center limit is reached).
 */
export function zoomAt(
  camera: Camera,
  viewport: Viewport,
  anchor: Point,
  factor: number,
): Camera {
  if (!Number.isFinite(factor) || factor <= 0) return camera;
  const zoom = clampZoom(camera.zoom * factor);
  if (zoom === camera.zoom) return camera;
  const anchored = screenToWorld(camera, viewport, anchor);
  return {
    zoom,
    centerX: clampCenter(anchored.x - (anchor.x - viewport.width / 2) / zoom),
    centerY: clampCenter(anchored.y - (anchor.y - viewport.height / 2) / zoom),
  };
}

/** Sets the zoom to an exact value, anchored at the viewport center. */
export function zoomTo(camera: Camera, zoom: number): Camera {
  return { ...camera, zoom: clampZoom(zoom) };
}

/** The world rectangle that the viewport shows. */
export function visibleWorldBounds(
  camera: Camera,
  viewport: Viewport,
): WorldBounds {
  const halfWidth = viewport.width / 2 / camera.zoom;
  const halfHeight = viewport.height / 2 / camera.zoom;
  return {
    minX: camera.centerX - halfWidth,
    minY: camera.centerY - halfHeight,
    maxX: camera.centerX + halfWidth,
    maxY: camera.centerY + halfHeight,
  };
}
