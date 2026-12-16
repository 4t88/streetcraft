import type { ReactNode } from 'react';
import { ThemeStoreContext } from './themeContext';
import type { ThemeStore } from './themeStore';

export function ThemeProvider({
  store,
  children,
}: {
  store: ThemeStore;
  children: ReactNode;
}) {
  return <ThemeStoreContext value={store}>{children}</ThemeStoreContext>;
}
