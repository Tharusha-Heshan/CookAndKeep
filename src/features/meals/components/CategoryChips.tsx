import React from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui';
import { MIN_TOUCH, useTheme } from '@/theme';
import type { Category } from '../types';

interface Props {
  categories: Category[];
  selected?: string;
  onSelect: (name: string) => void;
}

/** Horizontally scrolling category filter. */
export function CategoryChips({ categories, selected, onSelect }: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <FlatList
      horizontal
      data={categories}
      keyExtractor={c => c.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm, paddingVertical: spacing.xs }}
      renderItem={({ item }) => {
        const active = item.name === selected;
        return (
          <Pressable
            testID={`category-${item.name}`}
            onPress={() => onSelect(item.name)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${item.name} recipes`}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.surface,
                borderColor: active ? colors.primary : colors.border,
                borderRadius: radius.pill,
                paddingHorizontal: spacing.lg,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <AppText
              variant="label"
              style={{ color: active ? colors.onPrimary : colors.text }}
            >
              {item.name}
            </AppText>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: MIN_TOUCH,
    justifyContent: 'center',
    borderWidth: 1,
  },
});
