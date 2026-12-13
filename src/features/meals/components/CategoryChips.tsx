import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { AppText, PressableScale } from '@/components/ui';
import { MIN_TOUCH, useTheme } from '@/theme';
import type { Category } from '../types';

interface Props {
  categories: Category[];
  selected?: string;
  onSelect: (name: string) => void;
  /** Side padding inside the scroll area, so chips can scroll edge to edge. */
  inset?: number;
}

/** Visible chip height; hitSlop keeps the touch target at 48dp. */
const CHIP_HEIGHT = 36;
const SLOP = {
  top: (MIN_TOUCH - CHIP_HEIGHT) / 2,
  bottom: (MIN_TOUCH - CHIP_HEIGHT) / 2,
};

/** Horizontally scrolling category filter. The selected one turns red. */
export function CategoryChips({
  categories,
  selected,
  onSelect,
  inset = 0,
}: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <FlatList
      horizontal
      data={categories}
      keyExtractor={c => c.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: inset }}
      renderItem={({ item }) => {
        const active = item.name === selected;
        return (
          <PressableScale
            testID={`category-${item.name}`}
            onPress={() => onSelect(item.name)}
            hitSlop={SLOP}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${item.name} recipes`}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : 'transparent',
                borderColor: active ? colors.primary : colors.border,
                borderRadius: radius.md,
                paddingHorizontal: spacing.lg,
              },
            ]}
          >
            <AppText
              variant="label"
              style={{ color: active ? colors.onPrimary : colors.text }}
            >
              {item.name}
            </AppText>
          </PressableScale>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  chip: { height: CHIP_HEIGHT, justifyContent: 'center', borderWidth: 1 },
});
