import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  PREFERENCES_STORAGE_KEY,
  parsePreferences,
} from '../../../persistence/preferences';
import en from '../../../i18n/locales/en/common.json';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { createMemoryStorage } from '../../../test/storage';
import { ThemeSwitcher } from './ThemeSwitcher';

function storedTheme(storage: Storage | null) {
  return parsePreferences(storage?.getItem(PREFERENCES_STORAGE_KEY) ?? null)
    .theme;
}

describe('ThemeSwitcher', () => {
  it('is a named group with one radio per theme, named from the catalog', () => {
    renderWithProviders(<ThemeSwitcher />);

    expect(
      screen.getByRole('group', { name: en.theme.legend }),
    ).toBeInTheDocument();
    for (const name of [en.theme.light, en.theme.dark, en.theme.system]) {
      expect(screen.getByRole('radio', { name })).toBeInTheDocument();
    }
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('starts on System', () => {
    renderWithProviders(<ThemeSwitcher />);

    expect(screen.getByRole('radio', { name: en.theme.system })).toBeChecked();
  });

  it('shows the saved theme', () => {
    const storage = createMemoryStorage({
      [PREFERENCES_STORAGE_KEY]: JSON.stringify({ version: 1, theme: 'dark' }),
    });

    const { root } = renderWithProviders(<ThemeSwitcher />, { storage });

    expect(screen.getByRole('radio', { name: en.theme.dark })).toBeChecked();
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('applies the chosen theme to the page immediately and saves it', () => {
    const { root, storage } = renderWithProviders(<ThemeSwitcher />, {
      systemDark: false,
    });

    fireEvent.click(screen.getByRole('radio', { name: en.theme.dark }));

    expect(screen.getByRole('radio', { name: en.theme.dark })).toBeChecked();
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(storedTheme(storage)).toBe('dark');

    fireEvent.click(screen.getByRole('radio', { name: en.theme.light }));

    expect(root.getAttribute('data-theme')).toBe('light');
    expect(storedTheme(storage)).toBe('light');
  });

  it('keeps following the system while System is selected', () => {
    const { root, media } = renderWithProviders(<ThemeSwitcher />, {
      systemDark: false,
    });
    expect(root.getAttribute('data-theme')).toBe('light');

    media.setMatches(true);

    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(screen.getByRole('radio', { name: en.theme.system })).toBeChecked();
  });

  it('stays usable when storage is unavailable', () => {
    const { root } = renderWithProviders(<ThemeSwitcher />, { storage: null });

    fireEvent.click(screen.getByRole('radio', { name: en.theme.dark }));

    expect(screen.getByRole('radio', { name: en.theme.dark })).toBeChecked();
    expect(root.getAttribute('data-theme')).toBe('dark');
  });
});
