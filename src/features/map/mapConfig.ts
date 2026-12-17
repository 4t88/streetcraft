/**
 * Tunable map constants (D-55, D-56, D-57). Units are explicit in each name:
 * world distances are meters, screen distances are CSS pixels, and zoom is
 * CSS pixels per meter.
 */

/** Spacing of minor grid lines. Road endpoints snap to these points (D-15). */
export const GRID_MINOR_SPACING_M = 10;

/** Every this many minor lines, a major line is drawn (100 m). */
export const GRID_MAJOR_EVERY = 10;

/** Minor lines closer together than this on screen are hidden. */
export const GRID_MIN_LINE_SPACING_PX = 8;

export const MIN_ZOOM_PX_PER_M = 0.5;
export const MAX_ZOOM_PX_PER_M = 8;

/** The starting zoom, shown to the user as 100%. */
export const DEFAULT_ZOOM_PX_PER_M = 2;

/** Zoom levels used by the zoom buttons and the + and - keys. */
export const ZOOM_STEPS_PX_PER_M: readonly number[] = [
  0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8,
];

/** The camera center may not move further than this from the world origin. */
export const MAX_CENTER_DISTANCE_M = 10_000;

/** How far one arrow-key press moves the view. */
export const KEYBOARD_PAN_STEP_PX = 80;

/**
 * Wheel zoom sensitivity: the zoom factor is exp(-deltaY * sensitivity), with
 * deltaY in pixels. Trackpad pinch gestures arrive as wheel events with
 * ctrlKey set and small deltas, so they use a higher sensitivity.
 */
export const WHEEL_ZOOM_SENSITIVITY_PER_PX = 0.0015;
export const PINCH_WHEEL_ZOOM_SENSITIVITY_PER_PX = 0.01;

/** Wheel deltas in lines or pages are converted to pixels with these sizes. */
export const WHEEL_LINE_HEIGHT_PX = 16;
export const WHEEL_PAGE_HEIGHT_PX = 800;

/** Drawing resolution policy (D-55): never above this ratio... */
export const MAX_DRAWING_RATIO = 2;

/** ...and never more than this many canvas pixels. */
export const MAX_DRAWING_PIXELS = 4_500_000;

/** Lower bound so a huge canvas never becomes unreadably coarse. */
export const MIN_DRAWING_RATIO = 0.5;

/**
 * After the browser reports a lost canvas context, how long to wait for it to
 * be restored before showing the error state (D-55, best-effort recovery).
 * This is an interface timer, not a simulation clock.
 */
export const CONTEXT_RESTORE_TIMEOUT_MS = 5_000;
