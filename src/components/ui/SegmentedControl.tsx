import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { spring, useTheme } from '@/theme';
import { AppText } from './AppText';

export interface Segment<K extends string> {
  key: K;
  label: string;
  count?: number;
  testID?: string;
}

interface Props<K extends string> {
  segments: Segment<K>[];
  value: K;
  onChange: (key: K) => void;
}

const PAD = 4;

/** Two or more tabs on one track; the white thumb springs to the choice. */
export function SegmentedControl<K extends string>({
  segments,
  value,
  onChange,
}: Props<K>) {
  const { colors, spacing, radius, shadows } = useTheme();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    segments.findIndex(s => s.key === value),
  );
  const segW = width > 0 ? (width - PAD * 2) / segments.length : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withSpring(index * segW, spring.snappy);
  }, [index, segW, x]);

  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      style={[
        styles.track,
        {
          padding: PAD,
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.md,
        },
      ]}
    >
      {segW > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              width: segW,
              top: PAD,
              bottom: PAD,
              left: PAD,
              borderRadius: radius.md - PAD,
              backgroundColor: colors.surface,
            },
            shadows.sm,
            thumb,
          ]}
        />
      ) : null}
      {segments.map(s => {
        const active = s.key === value;
        return (
          <Pressable
            key={s.key}
            testID={s.testID}
            onPress={() => onChange(s.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={
              s.count === undefined ? s.label : `${s.label}, ${s.count}`
            }
            style={[styles.segment, { gap: spacing.sm }]}
          >
            <AppText variant="label" color={active ? 'text' : 'textSecondary'}>
              {s.label}
            </AppText>
            {s.count !== undefined ? (
              <View
                style={[
                  styles.count,
                  {
                    backgroundColor: active ? colors.primary : colors.border,
                    paddingHorizontal: spacing.sm - 2,
                  },
                ]}
              >
                <AppText
                  variant="caption"
                  style={[
                    styles.tabular,
                    {
                      color: active ? colors.onPrimary : colors.textSecondary,
                    },
                  ]}
                >
                  {s.count}
                </AppText>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row' },
  thumb: { position: 'absolute' },
  segment: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    minWidth: 22,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabular: { fontVariant: ['tabular-nums'], fontWeight: '600' },
});
