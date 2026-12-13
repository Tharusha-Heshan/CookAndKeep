import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { MIN_TOUCH, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';
import { PressableScale } from './PressableScale';

/**
 * primary:   red fill, the one main action on a screen
 * secondary: raised neutral fill, text colour
 * ghost:     hairline outline, for Cancel and other quiet actions
 * danger:    hairline outline in red, for destructive actions
 */
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  testID,
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const [pressed, setPressed] = useState(false);
  const isDisabled = disabled || loading;

  const fill: Record<Variant, string> = {
    primary: pressed ? colors.primaryPressed : colors.primary,
    secondary: colors.surfaceAlt,
    ghost: pressed ? colors.surfaceAlt : 'transparent',
    danger: pressed ? colors.primarySoft : 'transparent',
  };
  const ink: Record<Variant, string> = {
    primary: colors.onPrimary,
    secondary: colors.text,
    ghost: colors.text,
    danger: colors.danger,
  };
  const outlined = variant === 'ghost' || variant === 'danger';

  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={isDisabled}
      style={[
        styles.base,
        {
          backgroundColor: fill[variant],
          borderRadius: radius.md,
          paddingHorizontal: spacing.xl,
          opacity: isDisabled ? 0.5 : 1,
        },
        outlined && { borderWidth: 1, borderColor: colors.border },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={ink[variant]} />
      ) : (
        <View style={[styles.row, { gap: spacing.sm }]}>
          {icon && <Icon name={icon} rawColor={ink[variant]} size={18} />}
          <AppText variant="label" style={{ color: ink[variant] }}>
            {title}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
});
