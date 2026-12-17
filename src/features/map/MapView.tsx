import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { useTheme } from '../settings/theme/themeContext';
import { MapControls } from './MapControls';
import { mountMapSurface, type MapSurface } from './mapSurface';
import { createMapViewStore, type MapViewStore } from './mapViewStore';
import { createCanvasMapRenderer } from './render/canvasMapRenderer';
import type { MapRendererStatus } from './render/MapRenderer';

export interface MapViewProps {
  /** For tests; by default each map view owns its own store. */
  store?: MapViewStore;
}

/**
 * The map area: a Canvas 2D surface (D-55) with pan and zoom (D-57), on-screen
 * zoom controls, and best-effort recovery when the drawing context is lost.
 * Drawing and input run outside React; React only mounts them and shows the
 * controls and status.
 */
export function MapView({ store: providedStore }: MapViewProps) {
  const { t } = useTranslation();
  const { resolved: resolvedTheme } = useTheme();
  const headingId = useId();
  const instructionsId = useId();
  const [ownStore] = useState(createMapViewStore);
  const store = providedStore ?? ownStore;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const surfaceRef = useRef<MapSurface | null>(null);
  const [status, setStatus] = useState<MapRendererStatus>('ready');
  // A new canvas element per attempt: a context that never came back cannot
  // be recovered on the same element.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const renderer = createCanvasMapRenderer(canvas, {
      onStatusChange: setStatus,
    });
    setStatus(renderer.status);
    const surface = mountMapSurface({ canvas, store, renderer });
    surfaceRef.current = surface;
    return () => {
      surface.dispose();
      surfaceRef.current = null;
    };
  }, [store, attempt]);

  useEffect(() => {
    surfaceRef.current?.refreshColors();
  }, [resolvedTheme]);

  const failed = status === 'failed';

  return (
    <section
      aria-labelledby={headingId}
      className="relative flex-1 overflow-hidden rounded-panel border border-line bg-map-bg"
    >
      <h2 id={headingId} className="sr-only">
        {t('map.title')}
      </h2>
      <p id={instructionsId} className="sr-only">
        {t('map.instructions')}
      </p>
      <canvas
        key={attempt}
        ref={canvasRef}
        // The map is a custom widget that handles its own arrow keys, which is
        // what the application role means. jsx-a11y counts canvas as an
        // interactive element and application as a non-interactive role.
        // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role
        role="application"
        tabIndex={failed ? -1 : 0}
        aria-label={t('map.surfaceLabel')}
        aria-describedby={instructionsId}
        aria-hidden={failed ? true : undefined}
        className="absolute inset-0 block size-full touch-none select-none focus-visible:-outline-offset-4"
      />

      <div
        role="status"
        className="pointer-events-none absolute inset-x-0 top-3 flex justify-center"
      >
        {status === 'restoring' ? (
          <span className="rounded-control border border-line bg-surface px-3 py-1.5 text-sm text-fg shadow-sm">
            {t('map.restoring')}
          </span>
        ) : null}
      </div>

      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div
            role="alert"
            className="max-w-sm rounded-panel border border-line bg-surface p-4 text-fg shadow-sm"
          >
            <h3 className="font-semibold">{t('map.failedTitle')}</h3>
            <p className="mt-1 text-sm text-fg-secondary">
              {t('map.failedBody')}
            </p>
            <Button
              variant="primary"
              className="mt-3"
              onClick={() => {
                setAttempt((value) => value + 1);
              }}
            >
              {t('map.retry')}
            </Button>
          </div>
        </div>
      ) : null}

      <MapControls
        store={store}
        disabled={failed}
        className="absolute right-3 bottom-3"
      />
    </section>
  );
}
