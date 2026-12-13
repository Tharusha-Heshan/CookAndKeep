import React from 'react';
import { Image, ImageSourcePropType } from 'react-native';
import { useTheme } from '@/theme';

/**
 * The Cook & Keep logo: a lidded pot whose body is a bookmark (cook it,
 * keep it), set next to the Recursive Bold wordmark. Masters are SVGs in
 * assets/brand; these are the 1x/2x/3x exports.
 *
 * lockup: mark + wordmark, picks ink for the current theme
 * white:  all-white lockup, for brand-red backgrounds
 * mark:   the symbol alone (red, or white on red with onBrand)
 */
type Variant = 'lockup' | 'white' | 'mark';

const SOURCES = {
  lockupLight: require('../../../assets/logo/lockup-light.png'),
  lockupDark: require('../../../assets/logo/lockup-dark.png'),
  lockupWhite: require('../../../assets/logo/lockup-white.png'),
  markRed: require('../../../assets/logo/mark-red.png'),
  markWhite: require('../../../assets/logo/mark-white.png'),
} satisfies Record<string, ImageSourcePropType>;

/** Lockup artwork aspect (538×122 at 3x). */
const LOCKUP_ASPECT = 122 / 538;

interface Props {
  variant?: Variant;
  /** Width in points (lockups) or the square size (mark). */
  width?: number;
  /** For the mark: draw it white, for use on brand red. */
  onBrand?: boolean;
}

export function Logo({ variant = 'lockup', width = 200, onBrand }: Props) {
  const { scheme } = useTheme();

  if (variant === 'mark') {
    return (
      <Image
        source={onBrand ? SOURCES.markWhite : SOURCES.markRed}
        style={{ width, height: width }}
        accessibilityRole="image"
        accessibilityLabel="Cook & Keep"
        accessibilityIgnoresInvertColors
      />
    );
  }

  const source =
    variant === 'white'
      ? SOURCES.lockupWhite
      : scheme === 'dark'
      ? SOURCES.lockupDark
      : SOURCES.lockupLight;

  return (
    <Image
      source={source}
      style={{ width, height: Math.round(width * LOCKUP_ASPECT) }}
      resizeMode="contain"
      accessibilityRole="header"
      accessibilityLabel="Cook & Keep"
      accessibilityIgnoresInvertColors
    />
  );
}
