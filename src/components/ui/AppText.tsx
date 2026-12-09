import React from 'react';
import { Text, TextProps } from 'react-native';
import { ThemeColors, typography, useTheme } from '@/theme';

type Variant = keyof typeof typography;

interface Props extends TextProps {
  variant?: Variant;
  color?: keyof ThemeColors;
}

/** Text that always uses a typography token and a theme colour. */
export function AppText({
  variant = 'body',
  color = 'text',
  style,
  ...rest
}: Props) {
  const { colors } = useTheme();
  return (
    <Text
      style={[typography[variant], { color: colors[color] }, style]}
      {...rest}
    />
  );
}
