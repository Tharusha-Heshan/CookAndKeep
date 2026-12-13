import React, { memo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText, PressableScale } from '@/components/ui';
import { typography, useTheme } from '@/theme';
import type { MealSummary } from '../types';
import { thumbnail } from '../utils/mappers';

interface Props {
  meal: MealSummary;
  width: number;
  onPress: (mealId: string) => void;
  /** Rendered over the image's top-right corner (e.g. a favourite button). */
  accessory?: React.ReactNode;
  /**
   * Off inside a category list: every card there shares the category, so
   * repeating it adds nothing. The cuisine alone tells the cards apart.
   */
  showCategory?: boolean;
}

/** Room for a two-line title, so every card in a row has the same height. */
const TITLE_HEIGHT = typography.label.lineHeight * 2;

/**
 * The photo is the card: no box around it, the title sits on the page
 * below, like a dish in a cookbook.
 */
function MealCardBase({
  meal,
  width,
  onPress,
  accessory,
  showCategory = true,
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const subtitle = [showCategory ? meal.category : undefined, meal.area]
    .filter(Boolean)
    .join(' · ');

  return (
    <PressableScale
      testID={`meal-card-${meal.id}`}
      onPress={() => onPress(meal.id)}
      accessibilityRole="button"
      accessibilityLabel={`${meal.name}${subtitle ? `, ${subtitle}` : ''}`}
      accessibilityHint="Opens the recipe"
      style={{ width, gap: spacing.sm }}
    >
      <View>
        <Image
          source={{ uri: thumbnail(meal.thumb, 'medium') }}
          style={[
            styles.image,
            { borderRadius: radius.lg, backgroundColor: colors.surfaceAlt },
          ]}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        {accessory ? (
          <View style={[styles.accessory, { margin: spacing.sm }]}>
            {accessory}
          </View>
        ) : null}
      </View>
      <View style={{ gap: spacing.xxs, paddingHorizontal: spacing.xxs }}>
        <AppText
          variant="label"
          numberOfLines={2}
          style={{ minHeight: TITLE_HEIGHT }}
        >
          {meal.name}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </PressableScale>
  );
}

export const MealCard = memo(MealCardBase);

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 1 },
  accessory: { position: 'absolute', top: 0, right: 0 },
});
