import React from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { enterUp, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

interface Props {
  tone: 'error' | 'success' | 'info';
  message: string;
  testID?: string;
}

/** Inline message box for form-level feedback (e.g. "Invalid credentials"). */
export function Banner({ tone, message, testID }: Props) {
  const { colors, spacing, radius } = useTheme();
  const color =
    tone === 'error'
      ? colors.danger
      : tone === 'success'
      ? colors.success
      : colors.textSecondary;
  const icon =
    tone === 'error'
      ? 'alert-circle'
      : tone === 'success'
      ? 'check-circle'
      : 'info';

  return (
    <Animated.View
      entering={enterUp()}
      testID={testID}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.row,
        {
          backgroundColor:
            tone === 'error'
              ? colors.primarySoft
              : tone === 'success'
              ? 'rgba(22,163,74,0.10)'
              : colors.surfaceAlt,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.sm,
        },
      ]}
    >
      <Icon name={icon} rawColor={color} size={18} />
      <AppText style={styles.text}>{message}</AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  text: { flex: 1 },
});
