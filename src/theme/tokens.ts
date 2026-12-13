import { Platform, TextStyle, ViewStyle } from 'react-native';

/**
 * Design tokens: the single source of truth for colours, spacing,
 * typography, shape and motion. Components read them through useTheme()
 * instead of hard-coding values.
 *
 * Direction: a home kitchen. Warm neutral surfaces (60%), soft raised
 * surfaces (30%) and one tomato red (10%) kept for the action that
 * matters: the main button, a selection, a saved recipe. The same brand red
 * fills buttons in light and dark mode, so the app, its icon and its logo
 * always share one red.
 */

export type ColorScheme = 'light' | 'dark';

/** The Cook & Keep red. Logo, app icon, splash and every red fill. */
export const BRAND_RED = '#C81D25';

export interface ThemeColors {
  /** Brand red, identical in both themes. */
  brand: string;
  /** Red fill: primary buttons, selected chips, badges, tab indicator. */
  primary: string;
  primaryPressed: string;
  /** Red for text and icons on the page (lighter in dark mode for contrast). */
  primaryText: string;
  /** Pale red wash: error banners, a saved state. */
  primarySoft: string;
  /** Brand red at ~6%: secondary buttons, highlighted cards. */
  primaryTint: string;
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
  /** Fixed white for icons and controls on top of photos. */
  onImage: string;
  /** Fixed dark ink for icons on those white controls. */
  onImageInk: string;
  /** Warm shadow tint (never pure black on the light theme). */
  shadow: string;
}

const light: ThemeColors = {
  brand: BRAND_RED,
  primary: BRAND_RED, // 5.7:1 with white
  primaryPressed: '#A8161D',
  primaryText: BRAND_RED,
  primarySoft: '#FBEBEC',
  primaryTint: 'rgba(200,29,37,0.06)',
  onPrimary: '#FFFFFF',
  background: '#FAF8F6',
  surface: '#FFFFFF',
  surfaceAlt: '#F2EEEB',
  text: '#1C1716',
  textSecondary: '#5A5250',
  textMuted: '#857B79',
  border: 'rgba(28,23,22,0.08)',
  danger: BRAND_RED,
  success: '#16A34A',
  overlay: 'rgba(28,23,22,0.45)',
  onImage: '#FFFFFF',
  onImageInk: '#1C1716',
  shadow: '#4A2420',
};

const dark: ThemeColors = {
  brand: BRAND_RED,
  primary: BRAND_RED, // same red as the logo; white text stays 5.7:1
  primaryPressed: '#A8161D',
  primaryText: '#FF6B5E', // red text on dark surfaces, 6.3:1
  primarySoft: '#3A1E1C',
  primaryTint: 'rgba(255,107,94,0.10)',
  onPrimary: '#FFFFFF',
  background: '#121010',
  surface: '#1C1918',
  surfaceAlt: '#272322',
  text: '#F2EDEC',
  textSecondary: '#B5ACAA',
  textMuted: '#8E8583',
  border: 'rgba(242,237,236,0.08)',
  danger: '#FF6B5E',
  success: '#4CC38A',
  overlay: 'rgba(0,0,0,0.6)',
  onImage: '#FFFFFF',
  onImageInk: '#1C1716',
  shadow: '#000000',
};

export const palettes: Record<ColorScheme, ThemeColors> = { light, dark };

/** 4/8 grid. Related things 8–16 apart, groups twice that. */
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

/** Radius by size: tags 8, controls 14, cards 20, sheets 28. */
export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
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

/**
 * Four sizes (32 / 22 / 16 / 13) and two weights (400 / 600). Hierarchy
 * comes from size, weight and colour opacity, not from more sizes.
 */
export const typography = {
  /** Screen and recipe titles. */
  display: display(32, 38),
  /** Section headings ("Ingredients", "Method"). */
  title: display(22, 28),
  /** Emphasised body: card titles, row titles. */
  subtitle: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  /** Buttons, chips, labels. */
  label: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const satisfies Record<string, TextStyle>;

/**
 * Soft, tinted shadows for things that float (cards, the tab bar, buttons
 * over photos). iOS uses shadow props, Android uses elevation.
 */
const shadow =
  (tint: string) =>
  (y: number, blur: number, opacity: number, elevation: number) =>
    Platform.select<ViewStyle>({
      ios: {
        shadowColor: tint,
        shadowOffset: { width: 0, height: y },
        shadowRadius: blur,
        shadowOpacity: opacity,
      },
      default: { elevation, shadowColor: tint },
    });

const buildShadows = (tint: string) => {
  const s = shadow(tint);
  return {
    sm: s(1, 3, 0.08, 1),
    md: s(6, 18, 0.1, 4),
    lg: s(12, 32, 0.14, 10),
  };
};

/** Minimum touch target (44pt iOS / 48dp Android): we use 48 everywhere. */
export const MIN_TOUCH = 48;

export const iconSize = { sm: 16, md: 20, lg: 24 } as const;

/**
 * Motion: one easing curve, three durations and two springs for the whole
 * app. Springs are for things the finger moves (press, toggle, indicator);
 * timings for things that appear or fade.
 */
export const motion = {
  press: 150,
  fast: 150,
  base: 250,
  slow: 350,
  /** Delay between items in a staggered entrance. */
  stagger: 45,
  easing: [0.22, 1, 0.36, 1] as const,
  spring: {
    snappy: { damping: 20, stiffness: 300, mass: 0.8 },
    gentle: { damping: 18, stiffness: 180, mass: 1 },
  },
} as const;

export interface Theme {
  scheme: ColorScheme;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  shadows: ReturnType<typeof buildShadows>;
  typography: typeof typography;
  iconSize: typeof iconSize;
}

export const buildTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: palettes[scheme],
  spacing,
  radius,
  shadows: buildShadows(palettes[scheme].shadow),
  typography,
  iconSize,
});

/** Static light shadows for module-level styles that can't read the theme. */
export const shadows = buildShadows(light.shadow);
