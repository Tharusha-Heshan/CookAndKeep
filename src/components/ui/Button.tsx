import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { fadeIn, MIN_TOUCH, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';
import { PressableScale } from './PressableScale';

/**
 * primary:   brand-red fill, the one main action on a screen
 * secondary: soft red tint with red ink, a supporting action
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
  const { colors, spacing, radius, shadows } = useTheme();
  const isDisabled = disabled || loading;

  const fill: Record<Variant, string> = {
    primary: colors.primary,
    secondary: colors.primaryTint,
    ghost: 'transparent',
    danger: 'transparent',
  };
  const ink: Record<Variant, string> = {
    primary: colors.onPrimary,
    secondary: colors.primaryText,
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
      disabled={isDisabled}
      style={[
        styles.base,
        {
          backgroundColor: fill[variant],
          borderRadius: radius.md,
          paddingHorizontal: spacing.xl,
        },
        isDisabled && styles.disabled,
        variant === 'primary' && shadows.sm,
        outlined && [
          styles.outlined,
          {
            borderColor: variant === 'danger' ? colors.danger : colors.border,
          },
        ],
        style,
      ]}
    >
      {/* Tiny white inner highlight along the top edge of the red fill. */}
      {variant === 'primary' ? (
        <View
          pointerEvents="none"
          style={[styles.highlight, { borderRadius: radius.md }]}
        />
      ) : null}
      {loading ? (
        <Animated.View entering={fadeIn()} key="loading">
          <ActivityIndicator color={ink[variant]} />
        </Animated.View>
      ) : (
        <Animated.View
          entering={fadeIn()}
          key="label"
          style={[styles.row, { gap: spacing.sm }]}
        >
          {icon && <Icon name={icon} rawColor={ink[variant]} size={18} />}
          <AppText variant="label" style={{ color: ink[variant] }}>
            {title}
          </AppText>
        </Animated.View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH + 4,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  disabled: { opacity: 0.5 },
  outlined: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  highlight: {
    ...StyleSheet.absoluteFill,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
});
