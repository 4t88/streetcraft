import { describe, expect, it } from 'vitest';
import { readMapColors } from './mapColors';

const echo = (value: string) => `resolved(${value})`;

describe('readMapColors', () => {
  it('reads the map design tokens in the normal themes', () => {
    expect(readMapColors(echo, false)).toEqual({
      background: 'resolved(var(--color-map-bg))',
      gridMinor: 'resolved(var(--color-map-grid))',
      gridMajor: 'resolved(var(--color-map-grid-major))',
    });
  });

  it('uses system colors in forced-colors mode', () => {
    expect(readMapColors(echo, true)).toEqual({
      background: 'resolved(Canvas)',
      gridMinor: 'resolved(GrayText)',
      gridMajor: 'resolved(CanvasText)',
    });
  });
});
