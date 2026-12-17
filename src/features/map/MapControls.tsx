import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '../../components/IconButton';
import { cx } from '../../components/classNames';
import { MAX_ZOOM_PX_PER_M, MIN_ZOOM_PX_PER_M } from './mapConfig';
import { INITIAL_CAMERA, zoomPercent, type MapViewStore } from './mapViewStore';

export interface MapControlsProps {
  store: MapViewStore;
  /** Disables the controls when the map cannot be drawn. */
  disabled?: boolean;
  className?: string;
}

/** On-screen zoom controls: the non-gesture path for viewing the map (D-57). */
export function MapControls({ store, disabled, className }: MapControlsProps) {
  const { t } = useTranslation();
  const camera = useSyncExternalStore(
    store.subscribe,
    () => store.getState().camera,
  );
  const atInitialView =
    camera.centerX === INITIAL_CAMERA.centerX &&
    camera.centerY === INITIAL_CAMERA.centerY &&
    camera.zoom === INITIAL_CAMERA.zoom;

  return (
    <div
      role="group"
      aria-label={t('map.controlsLabel')}
      className={cx(
        'flex items-center gap-0.5 rounded-panel border border-line bg-surface p-1 text-fg shadow-sm',
        className,
      )}
    >
      <IconButton
        label={t('map.zoomOut')}
        title={t('map.zoomOutHint')}
        aria-keyshortcuts="-"
        icon={Minus}
        disabled={disabled === true || camera.zoom <= MIN_ZOOM_PX_PER_M}
        onClick={() => {
          store.zoomStep(-1);
        }}
      />
      <output
        aria-label={t('map.zoomLevel')}
        className="min-w-12 text-center text-sm tabular-nums text-fg-secondary"
      >
        {t('map.zoomPercent', { percent: zoomPercent(camera.zoom) })}
      </output>
      <IconButton
        label={t('map.zoomIn')}
        title={t('map.zoomInHint')}
        aria-keyshortcuts="+"
        icon={Plus}
        disabled={disabled === true || camera.zoom >= MAX_ZOOM_PX_PER_M}
        onClick={() => {
          store.zoomStep(1);
        }}
      />
      <IconButton
        label={t('map.resetView')}
        title={t('map.resetView')}
        icon={RotateCcw}
        disabled={disabled === true || atInitialView}
        onClick={() => {
          store.reset();
        }}
      />
    </div>
  );
}
