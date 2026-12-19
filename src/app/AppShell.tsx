import { Trans, useTranslation } from 'react-i18next';
import { MapView } from '../features/map/MapView';
import { ThemeSwitcher } from '../features/settings/theme/ThemeSwitcher';

/** The original logo (D-58), served unmodified from public/brand. */
const LOGO_SRC = '/brand/streetcraft-logo.png';

/**
 * The application shell: a compact top bar and the map. Tool rail, inspector,
 * and timeline regions are added by the phases that give them content.
 *
 * The top bar shows the brand (D-58) in three size tiers: below 360 px (the
 * header-only `xs` breakpoint), below 768 px, and 768 px and wider (`md`).
 * It stays at most 72 px tall at every width.
 */
export function AppShell() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <header className="flex items-center justify-between gap-1.5 border-b border-line bg-surface px-2 py-1.5 xs:gap-3 xs:px-3 xs:py-2 md:px-4">
        <div className="flex min-w-0 items-center gap-1.5 xs:gap-2 md:gap-3">
          {/*
           * Decorative: the wordmark beside it names the app. Scaled with CSS
           * only, always square like the original, so its proportions hold.
           */}
          <img
            src={LOGO_SRC}
            alt=""
            width={48}
            height={48}
            className="size-8 shrink-0 object-contain xs:size-10 md:size-12"
          />
          <div className="flex min-w-0 flex-col gap-px xs:gap-0.5 md:gap-[3px]">
            <h1 className="font-title text-[18px] leading-[1.05] font-bold tracking-[-0.02em] whitespace-nowrap xs:text-[20px] md:text-[24px]">
              <Trans
                i18nKey="app.wordmark"
                components={{ period: <span className="text-accent" /> }}
              />
            </h1>
            <p className="text-[12px] leading-[1.2] text-fg-muted italic xs:leading-[1.25] md:text-[13px]">
              {t('app.tagline')}
            </p>
          </div>
        </div>
        {/*
         * The switcher keeps its full width (44 px touch targets); the brand
         * column gives way instead, and the tagline wraps.
         */}
        <div className="shrink-0">
          <ThemeSwitcher />
        </div>
      </header>

      <main className="flex flex-1 p-2 md:p-3 lg:p-4">
        <MapView />
      </main>
    </div>
  );
}
