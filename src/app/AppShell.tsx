import { useTranslation } from 'react-i18next';
import { Panel } from '../components/Panel';
import { ThemeSwitcher } from '../features/settings/theme/ThemeSwitcher';
import { BrandMark } from './BrandMark';

/**
 * The Phase 02 application shell: a compact top bar and the map area. The map
 * area is a labeled placeholder; the canvas arrives in Phase 03. Tool rail,
 * inspector, and timeline regions are added by the phases that give them
 * content.
 */
export function AppShell() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <header className="flex items-center justify-between gap-3 border-b border-line bg-surface px-3 py-2 md:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark />
          <h1 className="truncate text-lg font-semibold">{t('app.name')}</h1>
        </div>
        <ThemeSwitcher />
      </header>

      <main className="flex flex-1 p-2 md:p-3 lg:p-4">
        <Panel
          title={t('shell.mapTitle')}
          tone="map"
          className="flex flex-1 flex-col items-center justify-center text-center"
        >
          <p>{t('shell.mapPlaceholder')}</p>
          <p className="mt-1 text-sm text-fg-muted">{t('app.tagline')}</p>
        </Panel>
      </main>
    </div>
  );
}
