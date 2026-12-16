import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { I18nextProvider } from 'react-i18next';
import { ThemeProvider } from '../features/settings/theme/ThemeProvider';
import {
  createThemeStore,
  type ThemeStore,
} from '../features/settings/theme/themeStore';
import { createI18n } from '../i18n';
import { createFakeMediaQuery } from './matchMedia';
import { createMemoryStorage } from './storage';

export interface ProvidersOptions {
  readonly systemDark?: boolean;
  readonly storage?: Storage | null;
}

/** Renders with i18n and a theme store whose storage, root, and system theme are fakes. */
export function renderWithProviders(
  ui: ReactElement,
  options: ProvidersOptions = {},
) {
  const media = createFakeMediaQuery(options.systemDark ?? false);
  const root = document.createElement('html');
  const storage =
    options.storage === undefined ? createMemoryStorage() : options.storage;
  const store: ThemeStore = createThemeStore({
    storage,
    root,
    matchMedia: media.matchMedia,
  });

  const result = render(
    <I18nextProvider i18n={createI18n()}>
      <ThemeProvider store={store}>{ui}</ThemeProvider>
    </I18nextProvider>,
  );

  return { ...result, store, media, root, storage };
}
