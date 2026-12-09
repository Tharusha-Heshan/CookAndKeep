import React from 'react';
import { Feather } from '@react-native-vector-icons/feather';
import { ThemeColors, useTheme } from '@/theme';

export type IconName = React.ComponentProps<typeof Feather>['name'];

interface Props {
  name: IconName;
  size?: number;
  color?: keyof ThemeColors;
  /** Raw colour override, e.g. white on top of an image. */
  rawColor?: string;
}

/** The only icon component in the app, so every icon is a Feather icon. */
export function Icon({ name, size, color = 'text', rawColor }: Props) {
  const { colors, iconSize } = useTheme();
  return (
    <Feather
      name={name}
      size={size ?? iconSize.md}
      color={rawColor ?? colors[color]}
    />
  );
}
