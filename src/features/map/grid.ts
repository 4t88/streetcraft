import { visibleWorldBounds, type Camera, type Viewport } from './camera';
import {
  GRID_MAJOR_EVERY,
  GRID_MIN_LINE_SPACING_PX,
  GRID_MINOR_SPACING_M,
} from './mapConfig';

/** Visible grid line positions in screen CSS pixels. */
export interface GridLines {
  readonly minorX: readonly number[];
  readonly minorY: readonly number[];
  readonly majorX: readonly number[];
  readonly majorY: readonly number[];
}

function linesAlong(
  min: number,
  max: number,
  toScreen: (world: number) => number,
  showMinor: boolean,
): { minor: number[]; major: number[] } {
  const minor: number[] = [];
  const major: number[] = [];
  // Integer indices avoid accumulating floating-point error.
  const first = Math.ceil(min / GRID_MINOR_SPACING_M);
  const last = Math.floor(max / GRID_MINOR_SPACING_M);
  for (let index = first; index <= last; index += 1) {
    const isMajor = index % GRID_MAJOR_EVERY === 0;
    if (!isMajor && !showMinor) continue;
    (isMajor ? major : minor).push(toScreen(index * GRID_MINOR_SPACING_M));
  }
  return { minor, major };
}

export function minorLinesVisible(zoom: number): boolean {
  return GRID_MINOR_SPACING_M * zoom >= GRID_MIN_LINE_SPACING_PX;
}

/** Computes the grid lines that fall inside the viewport. */
export function computeGridLines(
  camera: Camera,
  viewport: Viewport,
): GridLines {
  const bounds = visibleWorldBounds(camera, viewport);
  const showMinor = minorLinesVisible(camera.zoom);
  const vertical = linesAlong(
    bounds.minX,
    bounds.maxX,
    (x) => (x - camera.centerX) * camera.zoom + viewport.width / 2,
    showMinor,
  );
  const horizontal = linesAlong(
    bounds.minY,
    bounds.maxY,
    (y) => (y - camera.centerY) * camera.zoom + viewport.height / 2,
    showMinor,
  );
  return {
    minorX: vertical.minor,
    majorX: vertical.major,
    minorY: horizontal.minor,
    majorY: horizontal.major,
  };
}
