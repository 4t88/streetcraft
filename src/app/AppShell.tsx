import { useTranslation } from 'react-i18next';
import { MapView } from '../features/map/MapView';
import { ThemeSwitcher } from '../features/settings/theme/ThemeSwitcher';
import { BrandMark } from './BrandMark';

/**
 * The application shell: a compact top bar and the map. Tool rail, inspector,
 * and timeline regions are added by the phases that give them content.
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
        <MapView />
      </main>
    </div>
  );
}
