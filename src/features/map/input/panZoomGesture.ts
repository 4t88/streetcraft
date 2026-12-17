import type { Point } from '../camera';

/** A camera change produced by pointer movement, in screen CSS pixels. */
export type GestureChange =
  | { readonly kind: 'pan'; readonly dx: number; readonly dy: number }
  | {
      readonly kind: 'pinch';
      /** Content movement of the midpoint between the two pointers. */
      readonly dx: number;
      readonly dy: number;
      /** Zoom around the new midpoint. */
      readonly anchor: Point;
      readonly factor: number;
    };

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Tracks active pointers and turns their movement into pan and pinch-zoom
 * changes. One pointer pans; two pointers pan with their midpoint and zoom by
 * the change in distance. Further pointers are ignored.
 */
export class PanZoomGesture {
  private readonly pointers = new Map<number, Point>();

  get activePointerCount(): number {
    return this.pointers.size;
  }

  has(pointerId: number): boolean {
    return this.pointers.has(pointerId);
  }

  /** Starts tracking a pointer. Returns false if two are already tracked. */
  down(pointerId: number, position: Point): boolean {
    if (this.pointers.size >= 2) return false;
    this.pointers.set(pointerId, position);
    return true;
  }

  move(pointerId: number, position: Point): GestureChange | null {
    const previous = this.pointers.get(pointerId);
    if (!previous) return null;

    const other = [...this.pointers].find(([id]) => id !== pointerId)?.[1];
    this.pointers.set(pointerId, position);

    if (!other) {
      const dx = position.x - previous.x;
      const dy = position.y - previous.y;
      return dx === 0 && dy === 0 ? null : { kind: 'pan', dx, dy };
    }

    const before = midpoint(previous, other);
    const after = midpoint(position, other);
    const previousDistance = distance(previous, other);
    const factor =
      previousDistance > 0 ? distance(position, other) / previousDistance : 1;
    return {
      kind: 'pinch',
      dx: after.x - before.x,
      dy: after.y - before.y,
      anchor: after,
      factor,
    };
  }

  up(pointerId: number): void {
    this.pointers.delete(pointerId);
  }

  clear(): void {
    this.pointers.clear();
  }
}
