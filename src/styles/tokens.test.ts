import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import tokensCss from './tokens.css?raw';

type Theme = Record<string, string>;

const COLOR_DECLARATION = /(--color-[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g;

function readColors(blocks: Iterable<RegExpMatchArray>): Theme {
  const colors: Theme = {};
  for (const block of blocks) {
    for (const [, name, value] of (block[1] ?? '').matchAll(
      COLOR_DECLARATION,
    )) {
      if (name && value) colors[name] = value;
    }
  }
  return colors;
}

const light = readColors(tokensCss.matchAll(/@theme static\s*\{([^}]*)\}/g));
const dark = readColors(
  tokensCss.matchAll(/\[data-theme='dark'\]\s*\{([^}]*)\}/g),
);

const themes: readonly [string, Theme][] = [
  ['light', light],
  ['dark', dark],
];

function color(theme: Theme, name: string): string {
  const value = theme[`--color-${name}`];
  if (value === undefined) throw new Error(`Missing token --color-${name}`);
  return value;
}

/** [foreground, background, minimum contrast ratio, reason] */
const textPairs: readonly [string, string, number][] = [
  ...(['bg', 'surface', 'panel'] as const).flatMap((background) =>
    (['fg', 'fg-secondary', 'fg-muted'] as const).map(
      (text): [string, string, number] => [text, background, 4.5],
    ),
  ),
  ['on-accent', 'accent', 4.5],
  ['on-accent', 'accent-hover', 4.5],
];

const uiPairs: readonly [string, string, number][] = [
  ['accent', 'bg', 3],
  ['accent', 'surface', 3],
  ['focus', 'bg', 3],
  ['focus', 'surface', 3],
  ['focus', 'panel', 3],
  ['focus', 'map-bg', 3],
  ['line-strong', 'bg', 3],
  ['line-strong', 'surface', 3],
  ['vehicle-1', 'road', 3],
  ['vehicle-2', 'road', 3],
  ['vehicle-3', 'road', 3],
  ['congestion-free', 'road', 3],
  ['congestion-moderate', 'road', 3],
  ['congestion-heavy', 'road', 3],
  ['congestion-severe', 'road', 3],
  ['selection', 'map-bg', 3],
  ['preview', 'map-bg', 3],
  ['invalid', 'map-bg', 3],
];

describe('design tokens', () => {
  it('parses a complete set of color tokens', () => {
    expect(Object.keys(light).length).toBeGreaterThan(20);
  });

  it('defines every light token in the dark theme and nothing extra', () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });

  it('covers every token category listed in DESIGN_SYSTEM.md', () => {
    const names = Object.keys(light).map((name) =>
      name.replace('--color-', ''),
    );
    for (const required of [
      'bg',
      'surface',
      'panel',
      'line',
      'fg',
      'fg-secondary',
      'fg-muted',
      'accent',
      'accent-hover',
      'focus',
      'road',
      'road-edge',
      'junction',
      'map-grid',
      'map-grid-major',
      'selection',
      'preview',
      'invalid',
    ]) {
      expect(names).toContain(required);
    }
    expect(
      names.filter((name) => name.startsWith('vehicle-')).length,
    ).toBeGreaterThanOrEqual(3);
    expect(names.filter((name) => name.startsWith('congestion-')).length).toBe(
      4,
    );
  });

  describe.each(themes)('%s theme contrast', (_themeName, theme) => {
    it.each(textPairs)('text %s on %s is at least %s:1', (fg, bg, minimum) => {
      expect(
        contrastRatio(color(theme, fg), color(theme, bg)),
      ).toBeGreaterThanOrEqual(minimum);
    });

    it.each(uiPairs)('%s against %s is at least %s:1', (fg, bg, minimum) => {
      expect(
        contrastRatio(color(theme, fg), color(theme, bg)),
      ).toBeGreaterThanOrEqual(minimum);
    });

    it('keeps the decorative grid fainter than roads (OQ-14 unaffected)', () => {
      const road = contrastRatio(color(theme, 'road'), color(theme, 'map-bg'));
      for (const grid of ['map-grid', 'map-grid-major']) {
        const ratio = contrastRatio(color(theme, grid), color(theme, 'map-bg'));
        expect(ratio).toBeGreaterThan(1);
        expect(ratio).toBeLessThan(road);
      }
    });

    it('orders congestion levels by brightness, not hue alone', () => {
      const levels = ['free', 'moderate', 'heavy', 'severe'].map((level) =>
        color(theme, `congestion-${level}`),
      );
      const steps = levels
        .slice(1)
        .map((level, index) => contrastRatio(level, levels[index] ?? level));

      // Each step is visibly different in brightness (at least 1.2:1), and the
      // direction is the same for all steps, so the order reads without hue.
      for (const step of steps) expect(step).toBeGreaterThanOrEqual(1.2);
      const brightness = levels.map((level) => contrastRatio(level, '#000000'));
      const increasing = brightness.every(
        (value, i) => i === 0 || value > (brightness[i - 1] ?? 0),
      );
      const decreasing = brightness.every(
        (value, i) => i === 0 || value < (brightness[i - 1] ?? 0),
      );
      expect(increasing || decreasing).toBe(true);
    });
  });
});

describe('typography and motion tokens', () => {
  it('uses the system font stack for interface text (D-43)', () => {
    expect(tokensCss).toMatch(/--font-sans:\s*system-ui/);
  });

  it('uses Manrope for the title only, falling back to the system stack (D-60)', () => {
    expect(tokensCss).toMatch(
      /--font-title:\s*'Manrope',\s*var\(--font-sans\);/,
    );
  });

  it('keeps @font-face rules out of the token file', () => {
    // The single Manrope @font-face lives in index.css; e2e/header.spec.ts
    // checks it there, because unit tests load only this CSS file.
    expect(tokensCss).not.toMatch(
      /@font-face\s*\{|fonts\.googleapis|@import\s+url\(/,
    );
  });

  it('adds only a header breakpoint at 360 px, leaving the D-46 breakpoints alone', () => {
    const breakpoints = [
      ...tokensCss.matchAll(/--breakpoint-([\w-]+):\s*([^;]+);/g),
    ];

    expect(breakpoints.map(([, name, value]) => [name, value])).toEqual([
      ['xs', '22.5rem'],
    ]);
  });

  it('sets motion durations to zero under prefers-reduced-motion', () => {
    expect(tokensCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)\s*\{\s*:root\s*\{[^}]*--duration-fast:\s*0ms;[^}]*--duration-base:\s*0ms;/,
    );
  });
});
