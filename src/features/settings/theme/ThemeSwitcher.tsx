import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  SegmentedControl,
  type SegmentedOption,
} from '../../../components/SegmentedControl';
import type { ThemePreference } from '../../../persistence/preferences';
import { useTheme } from './themeContext';

/** Chooses the light, dark, or system theme. Applies and persists immediately. */
export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { preference, setPreference } = useTheme();

  const options: readonly SegmentedOption<ThemePreference>[] = [
    { value: 'light', label: t('theme.light'), icon: Sun },
    { value: 'dark', label: t('theme.dark'), icon: Moon },
    { value: 'system', label: t('theme.system'), icon: Monitor },
  ];

  return (
    <SegmentedControl
      legend={t('theme.legend')}
      options={options}
      value={preference}
      onChange={setPreference}
      collapseLabels
    />
  );
}
