import React, { createContext, useContext, useMemo } from 'react';
import { buildTheme, ColorScheme, Theme } from './tokens';

const ThemeContext = createContext<Theme>(buildTheme('light'));

interface Props {
  scheme: ColorScheme;
  children: React.ReactNode;
}

/**
 * Provides the active theme to the tree. The scheme is decided outside
 * (system setting or the user's saved preference) and passed in, so this
 * component stays a pure, easily testable provider.
 */
export function ThemeProvider({ scheme, children }: Props) {
  const theme = useMemo(() => buildTheme(scheme), [scheme]);
  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

export const useTheme = (): Theme => useContext(ThemeContext);
