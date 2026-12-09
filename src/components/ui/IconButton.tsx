import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { MIN_TOUCH, ThemeColors, useTheme } from '@/theme';
import { Icon, IconName } from './Icon';

interface Props {
  icon: IconName;
  onPress: () => void;
  /** Required: icon-only buttons need a label for screen readers. */
  accessibilityLabel: string;
  color?: keyof ThemeColors;
  rawColor?: string;
  size?: number;
  /** Draws a round translucent background (useful on top of images). */
  filled?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Icon-only button that always meets the 48dp minimum touch target. */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  color = 'text',
  rawColor,
  size,
  filled = false,
  disabled = false,
  style,
  testID,
}: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        filled && { backgroundColor: colors.surface },
        { opacity: disabled ? 0.4 : pressed ? 0.6 : 1 },
        style,
      ]}
    >
      <Icon name={icon} color={color} rawColor={rawColor} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: MIN_TOUCH,
    minHeight: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
