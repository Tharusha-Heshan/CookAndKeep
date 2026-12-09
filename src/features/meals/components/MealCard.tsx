import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';
import type { MealSummary } from '../types';
import { thumbnail } from '../utils/mappers';

interface Props {
  meal: MealSummary;
  width: number;
  onPress: (mealId: string) => void;
  /** Rendered over the image's top-right corner (e.g. a favourite button). */
  accessory?: React.ReactNode;
}

function MealCardBase({ meal, width, onPress, accessory }: Props) {
  const { colors, spacing, radius } = useTheme();
  const subtitle = [meal.category, meal.area].filter(Boolean).join(' · ');

  return (
    <Pressable
      testID={`meal-card-${meal.id}`}
      onPress={() => onPress(meal.id)}
      accessibilityRole="button"
      accessibilityLabel={`${meal.name}${subtitle ? `, ${subtitle}` : ''}`}
      accessibilityHint="Opens the recipe"
      style={({ pressed }) => [
        styles.card,
        {
          width,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderColor: colors.border,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View>
        <Image
          source={{ uri: thumbnail(meal.thumb, 'medium') }}
          style={[
            styles.image,
            {
              borderTopLeftRadius: radius.lg,
              borderTopRightRadius: radius.lg,
              backgroundColor: colors.surfaceAlt,
            },
          ]}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        {accessory ? (
          <View style={[styles.accessory, { margin: spacing.xs }]}>
            {accessory}
          </View>
        ) : null}
      </View>
      <View style={{ padding: spacing.md, gap: spacing.xxs }}>
        <AppText variant="label" numberOfLines={2}>
          {meal.name}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

export const MealCard = memo(MealCardBase);

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  image: { width: '100%', aspectRatio: 1 },
  accessory: { position: 'absolute', top: 0, right: 0 },
});
