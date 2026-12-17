import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import en from '../i18n/locales/en/common.json';
import { renderWithProviders } from '../test/renderWithProviders';
import { App } from './App';

describe('App shell', () => {
  it('has a banner with the product name as the only level-1 heading', () => {
    renderWithProviders(<App />);

    const banner = screen.getByRole('banner');
    expect(
      within(banner).getByRole('heading', { level: 1, name: en.app.name }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('has a main landmark containing the labeled map', () => {
    renderWithProviders(<App />);

    const main = screen.getByRole('main');
    const map = within(main).getByRole('region', { name: en.map.title });
    expect(
      within(map).getByRole('application', { name: en.map.surfaceLabel }),
    ).toBeInTheDocument();
  });

  it('offers the theme switcher in the banner', () => {
    renderWithProviders(<App />);

    const banner = screen.getByRole('banner');
    expect(
      within(banner).getByRole('group', { name: en.theme.legend }),
    ).toBeInTheDocument();
  });

  it('has no controls other than the theme switcher and the map view controls', () => {
    renderWithProviders(<App />);

    // Only real, working controls exist: three theme radios and the three
    // map view buttons (zoom out, zoom in, reset view).
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(
      screen
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual([en.map.zoomOut, en.map.zoomIn, en.map.resetView]);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
    expect(screen.queryAllByRole('slider')).toHaveLength(0);
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
  });

  it('does not contain empty toolbars, inspectors, or timelines', () => {
    renderWithProviders(<App />);

    expect(screen.queryAllByRole('toolbar')).toHaveLength(0);
    expect(screen.queryAllByRole('complementary')).toHaveLength(0);
    expect(screen.queryAllByRole('navigation')).toHaveLength(0);
  });
});
