import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

/** Height of the compact bar under the status bar. */
export const TOP_BAR_HEIGHT = 52;

interface Props {
  title: string;
  /** Quiet line under the title, e.g. a greeting or count. */
  caption?: string;
  /** Rendered on the right of the title row. */
  right?: React.ReactNode;
  /** When set, the large title fades and lifts as the page scrolls. */
  scrollY?: SharedValue<number>;
  testID?: string;
}

/**
 * Large serif title at the top of a tab screen. Place it inside the
 * scrolling content; pair it with <TopBar> so a compact title takes over
 * once the large one scrolls away.
 */
export function PageHeader({ title, caption, right, scrollY, testID }: Props) {
  const { spacing } = useTheme();
  const { top } = useSafeAreaInsets();

  const fade = useAnimatedStyle(() => {
    if (!scrollY) {
      return {};
    }
    return {
      opacity: interpolate(scrollY.value, [0, 56], [1, 0], Extrapolation.CLAMP),
      transform: [
        {
          translateY: interpolate(
            scrollY.value,
            [-100, 0, 56],
            [12, 0, -6],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.row,
        {
          paddingTop: top + spacing.xl,
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.lg,
          gap: spacing.md,
        },
        fade,
      ]}
    >
      <View style={styles.text}>
        <AppText variant="display" accessibilityRole="header" testID={testID}>
          {title}
        </AppText>
        {caption ? (
          <AppText color="textSecondary" style={{ marginTop: spacing.xxs }}>
            {caption}
          </AppText>
        ) : null}
      </View>
      {right}
    </Animated.View>
  );
}

interface TopBarProps {
  title: string;
  scrollY: SharedValue<number>;
  /** Scroll distance at which the bar is fully shown. */
  threshold?: number;
}

/**
 * Compact title bar pinned under the status bar. Invisible at the top of
 * the page, it fades in (with a hairline) once the large title is gone.
 */
export function TopBar({ title, scrollY, threshold = 64 }: TopBarProps) {
  const { colors, spacing } = useTheme();
  const { top } = useSafeAreaInsets();

  const bar = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [threshold - 24, threshold],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));
  const label = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [threshold - 24, threshold],
          [8, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.bar,
        {
          height: top + TOP_BAR_HEIGHT,
          paddingTop: top,
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
          paddingHorizontal: spacing.lg,
        },
        bar,
      ]}
    >
      <Animated.View style={label}>
        <AppText variant="label" numberOfLines={1}>
          {title}
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

/** Shared scroll position plus the handler to attach to an Animated list. */
export function useScrollY() {
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    scrollY.value = e.contentOffset.y;
  });
  return { scrollY, onScroll };
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  text: { flex: 1 },
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
