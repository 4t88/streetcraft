import type { Camera, Viewport } from '../camera';
import type { MapColors } from './mapColors';

/** Everything needed to draw one frame. Renderers never change domain state. */
export interface MapFrame {
  readonly camera: Camera;
  readonly viewport: Viewport;
  readonly colors: MapColors;
}

/**
 * - ready: drawing normally.
 * - restoring: the browser reported a lost drawing context; waiting for it.
 * - failed: no drawing context is available; the map shows an error.
 */
export type MapRendererStatus = 'ready' | 'restoring' | 'failed';

/**
 * The renderer boundary (D-55). Camera, grid, and input logic never depend on
 * the drawing technology, so a renderer can be replaced behind this interface.
 */
export interface MapRenderer {
  readonly status: MapRendererStatus;
  /** Canvas pixels per CSS pixel currently in use. */
  readonly drawingRatio: number;
  /** Sizes the drawing surface for a viewport (CSS pixels). */
  resize(viewport: Viewport, devicePixelRatio: number): void;
  render(frame: MapFrame): void;
  /** Re-checks the drawing context, for example when the tab becomes visible. */
  checkContext(): void;
  dispose(): void;
}
