import { Platform, TextStyle, ViewStyle } from 'react-native';

/**
 * Design tokens: the single source of truth for colours, spacing,
 * typography and shape. Components must read from here (via useTheme)
 * instead of hard-coding values.
 *
 * Direction: a home kitchen. Enamel-white surfaces and near-neutral greys,
 * one tomato red for the action that matters. The food photos carry the
 * rest of the colour.
 */

export type ColorScheme = 'light' | 'dark';

export interface ThemeColors {
  /** Tomato red: primary action, selection, step numbers. */
  primary: string;
  primaryPressed: string;
  /** Pale red wash for a selected or saved state. */
  primarySoft: string;
  onPrimary: string;
  background: string;
  surface: string;
  /** Raised step: inputs, chips, placeholders. */
  surfaceAlt: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  /** Hairline: primary text at low opacity. */
  border: string;
  danger: string;
  success: string;
  overlay: string;
  /** Fixed white for icons and text on top of photos. */
  onImage: string;
}

const light: ThemeColors = {
  primary: '#C81D25', // tomato, 5.7:1 with white
  primaryPressed: '#A8161D',
  primarySoft: '#FBEBEC',
  onPrimary: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F5F3F2',
  text: '#1C1716',
  textSecondary: '#5A5250',
  textMuted: '#857B79',
  border: 'rgba(28,23,22,0.10)',
  danger: '#C81D25',
  success: '#16A34A',
  overlay: 'rgba(0,0,0,0.45)',
  onImage: '#FFFFFF',
};

const dark: ThemeColors = {
  primary: '#FF6B5E', // coral, 6.3:1 on the dark surface
  primaryPressed: '#F2564A',
  primarySoft: '#3A1E1C',
  onPrimary: '#1A0E0D',
  background: '#141212',
  surface: '#1C1918',
  surfaceAlt: '#272322',
  text: '#F2EDEC',
  textSecondary: '#B5ACAA',
  textMuted: '#8E8583',
  border: 'rgba(242,237,236,0.10)',
  danger: '#FF6B5E',
  success: '#4CC38A',
  overlay: 'rgba(0,0,0,0.6)',
  onImage: '#FFFFFF',
};

export const palettes: Record<ColorScheme, ThemeColors> = { light, dark };

/** 4px grid. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

/** Radius by size: tags 6, controls 10, cards 16, sheets 24. */
export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Display serif for titles only; the system font does everything else. */
export const fonts = {
  display: 'Fraunces72ptSoft-SemiBold',
  displayRegular: 'Fraunces72ptSoft-Regular',
} as const;

// Custom fonts carry their weight in the file, so fontWeight stays normal.
const display = (fontSize: number, lineHeight: number): TextStyle => ({
  fontFamily: fonts.display,
  fontSize,
  lineHeight,
  fontWeight: 'normal',
});

export const typography = {
  /** Screen and recipe titles. */
  display: display(32, 38),
  /** Section headings ("Ingredients", "Method"). */
  title: display(22, 28),
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '500' },
} as const satisfies Record<string, TextStyle>;

/**
 * Light theme: soft neutral shadows for things that float (photo cards,
 * buttons over images). iOS uses shadow props, Android uses elevation.
 */
const shadow = (y: number, blur: number, opacity: number, elevation: number) =>
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: y },
      shadowRadius: blur,
      shadowOpacity: opacity,
    },
    default: { elevation, shadowColor: '#000000' },
  });

export const shadows = {
  sm: shadow(1, 3, 0.08, 1),
  md: shadow(6, 20, 0.1, 4),
} as const;

/** Minimum touch target (44pt iOS / 48dp Android): we use 48 everywhere. */
export const MIN_TOUCH = 48;

export const iconSize = { sm: 16, md: 20, lg: 24 } as const;

/** One easing curve and a few durations for all motion. */
export const motion = {
  press: 140,
  enter: 320,
} as const;

export interface Theme {
  scheme: ColorScheme;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  shadows: typeof shadows;
  typography: typeof typography;
  iconSize: typeof iconSize;
}

export const buildTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: palettes[scheme],
  spacing,
  radius,
  shadows,
  typography,
  iconSize,
});
