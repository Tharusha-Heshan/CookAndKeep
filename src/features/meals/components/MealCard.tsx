import React, { memo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { AppText, PressableScale, Skeleton } from '@/components/ui';
import { enterUp, typography, useTheme } from '@/theme';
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
  /** Position in the list; the first few cards rise in one after another. */
  index?: number;
}

/** Room for a two-line title, so every card in a row has the same height. */
const TITLE_HEIGHT = typography.subtitle.lineHeight * 2;
/** Only the first screenful animates in; the rest appear instantly. */
const ANIMATED_ITEMS = 8;

/**
 * A recipe card: the photo on top, the name and cuisine below, all on one
 * soft raised surface.
 */
function MealCardBase({
  meal,
  width,
  onPress,
  accessory,
  showCategory = true,
  index = 0,
}: Props) {
  const { colors, spacing, radius, shadows } = useTheme();
  const subtitle = [showCategory ? meal.category : undefined, meal.area]
    .filter(Boolean)
    .join(' · ');

  return (
    <Animated.View
      entering={index < ANIMATED_ITEMS ? enterUp(index) : undefined}
      style={{ width }}
    >
      <PressableScale
        testID={`meal-card-${meal.id}`}
        onPress={() => onPress(meal.id)}
        accessibilityRole="button"
        accessibilityLabel={`${meal.name}${subtitle ? `, ${subtitle}` : ''}`}
        accessibilityHint="Opens the recipe"
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderRadius: radius.lg },
          shadows.sm,
        ]}
      >
        <View style={[styles.clip, { borderRadius: radius.lg }]}>
          <Image
            source={{ uri: thumbnail(meal.thumb, 'medium') }}
            style={[styles.image, { backgroundColor: colors.surfaceAlt }]}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
          <View
            style={{
              gap: spacing.xxs,
              paddingHorizontal: spacing.md,
              paddingTop: spacing.md,
              paddingBottom: spacing.lg,
            }}
          >
            <AppText
              variant="subtitle"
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
        </View>
        {accessory ? (
          <View style={[styles.accessory, { margin: spacing.sm }]}>
            {accessory}
          </View>
        ) : null}
      </PressableScale>
    </Animated.View>
  );
}

export const MealCard = memo(MealCardBase);

/** Loading placeholder in the exact shape of a MealCard. */
export function MealCardSkeleton({ width }: { width: number }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View
      style={[
        styles.card,
        { width, backgroundColor: colors.surface, borderRadius: radius.lg },
      ]}
    >
      <Skeleton
        height={width}
        radius={0}
        style={{
          borderTopLeftRadius: radius.lg,
          borderTopRightRadius: radius.lg,
        }}
      />
      <View style={{ padding: spacing.md, gap: spacing.sm }}>
        <Skeleton width="85%" height={14} />
        <Skeleton width="55%" height={14} />
        <Skeleton width="40%" height={10} style={{ marginTop: spacing.xs }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {},
  clip: { overflow: 'hidden' },
  image: { width: '100%', aspectRatio: 1 },
  accessory: { position: 'absolute', top: 0, right: 0 },
});
