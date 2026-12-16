import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it } from 'vitest';
import { createI18n } from '../i18n';
import en from '../i18n/locales/en/common.json';
import { App } from './App';

function renderApp() {
  return render(
    <I18nextProvider i18n={createI18n()}>
      <App />
    </I18nextProvider>,
  );
}

describe('App', () => {
  it('renders a main landmark with the product name as its only heading', () => {
    renderApp();

    const main = screen.getByRole('main');
    expect(main).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: en.app.name }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading')).toHaveLength(1);
  });

  it('takes its text from the English catalog', () => {
    renderApp();

    expect(screen.getByText(en.app.tagline)).toBeInTheDocument();
  });

  it('renders no interactive controls in the Phase 01 shell', () => {
    renderApp();

    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
  });
});
