import { computeGridLines } from '../grid';
import { backingSize, drawingRatio } from '../drawingResolution';
import { CONTEXT_RESTORE_TIMEOUT_MS } from '../mapConfig';
import type { MapFrame, MapRenderer, MapRendererStatus } from './MapRenderer';

export interface CanvasMapRendererOptions {
  readonly onStatusChange: (status: MapRendererStatus) => void;
  readonly restoreTimeoutMs?: number;
}

type ContextWithLossCheck = CanvasRenderingContext2D & {
  isContextLost?: () => boolean;
};

/**
 * Draws lines at integer canvas pixels plus half a pixel, so 1-pixel lines
 * stay crisp instead of blurring across two pixels.
 */
function crisp(position: number, ratio: number): number {
  return Math.round(position * ratio) + 0.5;
}

function strokeLines(
  context: CanvasRenderingContext2D,
  xs: readonly number[],
  ys: readonly number[],
  ratio: number,
  width: number,
  height: number,
): void {
  if (xs.length === 0 && ys.length === 0) return;
  context.beginPath();
  for (const x of xs) {
    const px = crisp(x, ratio);
    context.moveTo(px, 0);
    context.lineTo(px, height);
  }
  for (const y of ys) {
    const py = crisp(y, ratio);
    context.moveTo(0, py);
    context.lineTo(width, py);
  }
  context.stroke();
}

/**
 * The Canvas 2D map renderer (D-55). It redraws the whole visible map from
 * the frame it is given and keeps no domain state, so after a lost context it
 * can redraw from the latest frame. Context-loss recovery is best-effort:
 * browsers that never report loss simply keep drawing.
 */
export function createCanvasMapRenderer(
  canvas: HTMLCanvasElement,
  options: CanvasMapRendererOptions,
): MapRenderer {
  const timeoutMs = options.restoreTimeoutMs ?? CONTEXT_RESTORE_TIMEOUT_MS;
  const context: ContextWithLossCheck | null = canvas.getContext('2d', {
    alpha: false,
  });

  let status: MapRendererStatus = context ? 'ready' : 'failed';
  let ratio = 1;
  let lastFrame: MapFrame | null = null;
  let restoreTimer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  function setStatus(next: MapRendererStatus): void {
    if (next === status || disposed) return;
    status = next;
    options.onStatusChange(next);
  }

  function draw(frame: MapFrame): void {
    if (!context || status !== 'ready') return;
    const { width, height } = canvas;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = frame.colors.background;
    context.fillRect(0, 0, width, height);

    const grid = computeGridLines(frame.camera, frame.viewport);
    context.lineWidth = 1;
    context.strokeStyle = frame.colors.gridMinor;
    strokeLines(context, grid.minorX, grid.minorY, ratio, width, height);
    context.strokeStyle = frame.colors.gridMajor;
    strokeLines(context, grid.majorX, grid.majorY, ratio, width, height);
  }

  function onContextLost(): void {
    // Not calling preventDefault: an uncanceled event asks the browser to
    // restore the context.
    if (status !== 'ready') return;
    setStatus('restoring');
    clearTimeout(restoreTimer);
    restoreTimer = setTimeout(() => {
      setStatus('failed');
    }, timeoutMs);
  }

  function onContextRestored(): void {
    if (status === 'ready') return;
    clearTimeout(restoreTimer);
    setStatus('ready');
    if (lastFrame) draw(lastFrame);
  }

  canvas.addEventListener('contextlost', onContextLost);
  canvas.addEventListener('contextrestored', onContextRestored);

  return {
    get status() {
      return status;
    },
    get drawingRatio() {
      return ratio;
    },
    resize(viewport, devicePixelRatio) {
      ratio = drawingRatio(devicePixelRatio, viewport.width, viewport.height);
      const size = backingSize(viewport.width, viewport.height, ratio);
      if (canvas.width !== size.width) canvas.width = size.width;
      if (canvas.height !== size.height) canvas.height = size.height;
    },
    render(frame) {
      lastFrame = frame;
      draw(frame);
    },
    checkContext() {
      if (context?.isContextLost?.() && status === 'ready') onContextLost();
    },
    dispose() {
      clearTimeout(restoreTimer);
      canvas.removeEventListener('contextlost', onContextLost);
      canvas.removeEventListener('contextrestored', onContextRestored);
      disposed = true;
    },
  };
}
