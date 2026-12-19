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

  it('renders the wordmark with the period in the accent color', () => {
    renderWithProviders(<App />);

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(/^streetcraft\.$/);
    expect(heading).toHaveClass('font-title', 'font-bold');

    const period = within(heading).getByText('.');
    expect(period.tagName).toBe('SPAN');
    expect(period).toHaveClass('text-accent');
    expect(heading.firstChild?.textContent).toBe('streetcraft');
  });

  it('keeps the marked-up wordmark in step with the plain app name', () => {
    expect(en.app.wordmark.replace(/<\/?[a-z]+>/g, '')).toBe(en.app.name);
    expect(en.app.name).toBe('streetcraft.');
  });

  it('shows the tagline below the title in italic muted text, never hidden', () => {
    renderWithProviders(<App />);

    const banner = screen.getByRole('banner');
    const tagline = within(banner).getByText(en.app.tagline);
    expect(en.app.tagline).toBe('i could make a better street than this');
    expect(tagline.tagName).toBe('P');
    expect(tagline).toHaveClass('italic', 'text-fg-muted');
    expect(tagline).not.toHaveClass('sr-only', 'hidden', 'truncate');
    expect(tagline).not.toHaveAttribute('aria-hidden');
    expect(tagline).not.toHaveClass('font-title');
    expect(
      screen
        .getByRole('heading', { level: 1 })
        .compareDocumentPosition(tagline),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('shows the original logo as a decorative image beside the wordmark', () => {
    renderWithProviders(<App />);

    const banner = screen.getByRole('banner');
    const logo = banner.querySelector('img');
    expect(logo).not.toBeNull();
    expect(logo).toHaveAttribute('src', '/brand/streetcraft-logo.png');
    expect(logo).toHaveAttribute('alt', '');
    expect(within(banner).queryByRole('img')).toBeNull();
    // Square, like the original, so CSS scaling keeps its proportions.
    expect(logo).toHaveClass(
      'size-8',
      'xs:size-10',
      'md:size-12',
      'object-contain',
    );
    expect(logo?.closest('h1')).toBeNull();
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
