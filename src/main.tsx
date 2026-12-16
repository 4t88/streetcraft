import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { App } from './app/App';
import { ThemeProvider } from './features/settings/theme/ThemeProvider';
import { createThemeStore } from './features/settings/theme/themeStore';
import { bindDocumentToLanguage, createI18n } from './i18n';
import './styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Streetcraft could not start: the #root element is missing.');
}

const i18n = createI18n();
bindDocumentToLanguage(i18n);
const themeStore = createThemeStore();

createRoot(rootElement).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <ThemeProvider store={themeStore}>
        <App />
      </ThemeProvider>
    </I18nextProvider>
  </StrictMode>,
);
