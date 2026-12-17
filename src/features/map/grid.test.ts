import { describe, expect, it } from 'vitest';
import { computeGridLines, minorLinesVisible } from './grid';
import {
  GRID_MAJOR_EVERY,
  GRID_MIN_LINE_SPACING_PX,
  GRID_MINOR_SPACING_M,
} from './mapConfig';

const viewport = { width: 400, height: 200 };

describe('computeGridLines', () => {
  it('places lines every 10 m with a major line every 100 m', () => {
    // 1 px per meter, world x from -200 to 200, y from -100 to 100.
    const grid = computeGridLines(
      { centerX: 0, centerY: 0, zoom: 1 },
      viewport,
    );
    expect(grid.majorX).toEqual([0, 100, 200, 300, 400]);
    expect(grid.majorY).toEqual([0, 100, 200]);
    expect(grid.minorX).toHaveLength(41 - 5);
    expect(grid.minorX).toContain(110);
    expect(grid.minorX).not.toContain(100);
    expect(grid.minorY).toHaveLength(21 - 3);
  });

  it('follows the camera', () => {
    const grid = computeGridLines(
      { centerX: 55, centerY: 0, zoom: 1 },
      viewport,
    );
    // World x = 100 appears 45 px right of the viewport center.
    expect(grid.majorX).toContain(245);
  });

  it('hides minor lines when they would be closer than the minimum spacing', () => {
    const dense = (GRID_MIN_LINE_SPACING_PX - 0.01) / GRID_MINOR_SPACING_M;
    const sparse = GRID_MIN_LINE_SPACING_PX / GRID_MINOR_SPACING_M;
    expect(minorLinesVisible(dense)).toBe(false);
    expect(minorLinesVisible(sparse)).toBe(true);
    const grid = computeGridLines(
      { centerX: 0, centerY: 0, zoom: dense },
      viewport,
    );
    expect(grid.minorX).toEqual([]);
    expect(grid.majorX.length).toBeGreaterThan(0);
  });

  it('keeps major lines at exact multiples far from the origin', () => {
    const zoom = 2;
    const grid = computeGridLines(
      { centerX: 9_876.5, centerY: -4_321.25, zoom },
      viewport,
    );
    for (const x of grid.majorX) {
      const world = (x - viewport.width / 2) / zoom + 9_876.5;
      const spacing = GRID_MINOR_SPACING_M * GRID_MAJOR_EVERY;
      expect(
        Math.abs(world / spacing - Math.round(world / spacing)),
      ).toBeLessThan(1e-9);
    }
  });
});
