import React, { useEffect } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AppText, Icon, IconName } from '@/components/ui';
import { MIN_TOUCH, motion, timing, useTheme } from '@/theme';

interface Props {
  icon: IconName;
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  testID?: string;
}

/**
 * A labelled switch row. The icon sits in a soft tinted square and turns
 * smoothly whenever it changes (sun ↔ moon).
 */
export function SettingRow({
  icon,
  title,
  description,
  value,
  onValueChange,
  testID,
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const turn = useSharedValue(0);

  useEffect(() => {
    turn.value = withTiming(turn.value + 1, timing(motion.slow));
    // Only the icon name matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [icon]);

  const spin = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.value * 180}deg` }],
  }));

  return (
    <View
      style={[styles.row, { gap: spacing.md, paddingVertical: spacing.md }]}
    >
      <View
        style={[
          styles.icon,
          {
            backgroundColor: value ? colors.primaryTint : colors.surfaceAlt,
            borderRadius: radius.sm + 2,
          },
        ]}
      >
        <Animated.View style={spin}>
          <Icon
            name={icon}
            size={18}
            rawColor={value ? colors.primaryText : colors.textSecondary}
          />
        </Animated.View>
      </View>
      <View style={styles.text}>
        <AppText variant="subtitle">{title}</AppText>
        {description ? (
          <AppText variant="caption" color="textMuted">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        testID={testID}
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={title}
        trackColor={{ true: colors.primary, false: colors.surfaceAlt }}
        thumbColor={colors.onPrimary}
        ios_backgroundColor={colors.surfaceAlt}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH },
  text: { flex: 1 },
  icon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
