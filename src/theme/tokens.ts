/**
 * Design tokens: the single source of truth for colours, spacing,
 * typography and shape. Components must read from here (via useTheme)
 * instead of hard-coding values.
 */

export type ColorScheme = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  accent: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  danger: string;
  success: string;
  overlay: string;
}

const light: ThemeColors = {
  primary: '#C4532E', // warm terracotta
  primaryPressed: '#A64322',
  onPrimary: '#FFFFFF',
  accent: '#E9A23B', // saffron
  background: '#FBF7F2',
  surface: '#FFFFFF',
  surfaceAlt: '#F3ECE3',
  text: '#2B211C',
  textMuted: '#7A6A60',
  border: '#E5DBD0',
  danger: '#C62828',
  success: '#2E7D32',
  overlay: 'rgba(0,0,0,0.45)',
};

const dark: ThemeColors = {
  primary: '#E8784F',
  primaryPressed: '#D2643C',
  onPrimary: '#1A120E',
  accent: '#F0B65A',
  background: '#16120F',
  surface: '#221C18',
  surfaceAlt: '#2E2621',
  text: '#F4ECE6',
  textMuted: '#B3A49A',
  border: '#3B322C',
  danger: '#EF6B6B',
  success: '#66BB6A',
  overlay: 'rgba(0,0,0,0.6)',
};

export const palettes: Record<ColorScheme, ThemeColors> = { light, dark };

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  subtitle: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
} as const;

/** Minimum touch target (44pt iOS / 48dp Android): we use 48 everywhere. */
export const MIN_TOUCH = 48;

export const iconSize = { sm: 16, md: 22, lg: 28 } as const;

export interface Theme {
  scheme: ColorScheme;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  iconSize: typeof iconSize;
}

export const buildTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: palettes[scheme],
  spacing,
  radius,
  typography,
  iconSize,
});
