import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Icon } from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import { MIN_TOUCH, useTheme } from '@/theme';
import { useFavourite } from '../hooks/useFavourite';

interface Props {
  meal: MealSummary;
}

/**
 * Heart toggle. Feather has no filled heart, so the saved state is shown with
 * a solid coloured circle behind a white heart.
 */
export function FavouriteButton({ meal }: Props) {
  const { colors } = useTheme();
  const { isFavourite, toggle } = useFavourite(meal);

  return (
    <Pressable
      testID={`favourite-toggle-${meal.id}`}
      onPress={toggle}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityState={{ selected: isFavourite }}
      accessibilityLabel={
        isFavourite
          ? `Remove ${meal.name} from favourites`
          : `Save ${meal.name} to favourites`
      }
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isFavourite ? colors.primary : colors.surface,
          borderColor: isFavourite ? colors.primary : colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Icon
        name="heart"
        size={20}
        rawColor={isFavourite ? colors.onPrimary : colors.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
