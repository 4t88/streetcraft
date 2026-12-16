import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { App } from './app/App';
import { bindDocumentToLanguage, createI18n } from './i18n';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Streetcraft could not start: the #root element is missing.');
}

const i18n = createI18n();
bindDocumentToLanguage(i18n);

createRoot(rootElement).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  </StrictMode>,
);
