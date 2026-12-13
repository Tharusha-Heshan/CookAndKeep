import {
  DarkTheme,
  DefaultTheme,
  Theme as NavTheme,
} from '@react-navigation/native';
import type { Theme } from '@/theme';

/** Maps our design tokens onto React Navigation's theme (headers, tabs). */
export function toNavigationTheme(theme: Theme): NavTheme {
  const base = theme.scheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.primary,
    },
  };
}
