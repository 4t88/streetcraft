/** Map colors as CSS color strings the canvas accepts. */
export interface MapColors {
  readonly background: string;
  readonly gridMinor: string;
  readonly gridMajor: string;
}

/** Design tokens in the normal themes (tokens.css). */
const TOKEN_SOURCES: MapColors = {
  background: 'var(--color-map-bg)',
  gridMinor: 'var(--color-map-grid)',
  gridMajor: 'var(--color-map-grid-major)',
};

/**
 * System colors in forced-colors mode. Browsers do not adjust canvas
 * content, so the renderer uses the user's colors itself.
 */
const FORCED_SOURCES: MapColors = {
  background: 'Canvas',
  gridMinor: 'GrayText',
  gridMajor: 'CanvasText',
};

export type ColorResolver = (cssColor: string) => string;

export function readMapColors(
  resolve: ColorResolver,
  forcedColors: boolean,
): MapColors {
  const sources = forcedColors ? FORCED_SOURCES : TOKEN_SOURCES;
  return {
    background: resolve(sources.background),
    gridMinor: resolve(sources.gridMinor),
    gridMajor: resolve(sources.gridMajor),
  };
}

/**
 * Resolves a CSS color (a token reference or a system color) to the browser's
 * computed rgb() value, using a hidden probe element. The probe opts out of
 * forced-colors adjustment so it reports the requested color itself.
 */
export function createDocumentColorResolver(
  targetDocument: Document,
): ColorResolver {
  return (cssColor) => {
    const probe = targetDocument.createElement('span');
    probe.style.setProperty('forced-color-adjust', 'none');
    probe.style.setProperty('display', 'none');
    probe.style.color = cssColor;
    targetDocument.body.append(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    return resolved;
  };
}
