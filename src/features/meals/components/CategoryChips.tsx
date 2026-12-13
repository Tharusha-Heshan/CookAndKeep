import React, { useEffect, useRef } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { PressableScale } from '@/components/ui';
import { MIN_TOUCH, timing, typography, useTheme } from '@/theme';
import type { Category } from '../types';

interface Props {
  categories: Category[];
  selected?: string;
  onSelect: (name: string) => void;
  /** Side padding inside the scroll area, so chips can scroll edge to edge. */
  inset?: number;
}

/** Visible chip height; hitSlop keeps the touch target at 48dp. */
const CHIP_HEIGHT = 40;
const SLOP = {
  top: (MIN_TOUCH - CHIP_HEIGHT) / 2,
  bottom: (MIN_TOUCH - CHIP_HEIGHT) / 2,
};

function Chip({
  name,
  active,
  onPress,
}: {
  name: string;
  active: boolean;
  onPress: () => void;
}) {
  const { colors, spacing, radius } = useTheme();
  const on = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    on.value = withTiming(active ? 1 : 0, timing());
  }, [active, on]);

  const fill = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      on.value,
      [0, 1],
      [colors.surfaceAlt, colors.primary],
    ),
  }));
  const ink = useAnimatedStyle(() => ({
    color: interpolateColor(on.value, [0, 1], [colors.text, colors.onPrimary]),
  }));

  return (
    <PressableScale
      testID={`category-${name}`}
      onPress={onPress}
      hitSlop={SLOP}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${name} recipes`}
    >
      <Animated.View
        style={[
          styles.chip,
          { borderRadius: radius.pill, paddingHorizontal: spacing.lg },
          fill,
        ]}
      >
        <Animated.Text style={[typography.label, styles.label, ink]}>
          {name}
        </Animated.Text>
      </Animated.View>
    </PressableScale>
  );
}

/**
 * Horizontally scrolling category filter. The selected chip eases to brand
 * red and scrolls itself into view.
 */
export function CategoryChips({
  categories,
  selected,
  onSelect,
  inset = 0,
}: Props) {
  const { spacing } = useTheme();
  const list = useRef<FlatList<Category>>(null);

  useEffect(() => {
    const i = categories.findIndex(c => c.name === selected);
    if (i >= 0) {
      list.current?.scrollToIndex({ index: i, viewPosition: 0.5 });
    }
  }, [selected, categories]);

  return (
    <FlatList
      ref={list}
      horizontal
      data={categories}
      keyExtractor={c => c.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: inset }}
      onScrollToIndexFailed={() => {}}
      renderItem={({ item }) => (
        <Chip
          name={item.name}
          active={item.name === selected}
          onPress={() => onSelect(item.name)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  chip: { height: CHIP_HEIGHT, justifyContent: 'center' },
  label: { fontSize: 15 },
});
