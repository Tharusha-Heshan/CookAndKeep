import React from 'react';
import { StyleSheet } from 'react-native';
import { Icon, PressableScale } from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import { MIN_TOUCH, palettes, useTheme } from '@/theme';
import { useFavourite } from '../hooks/useFavourite';

interface Props {
  meal: MealSummary;
}

/** Visible circle; hitSlop brings the touch area up to the 48dp minimum. */
const SIZE = 36;
const SLOP = (MIN_TOUCH - SIZE) / 2;

/**
 * Heart toggle that sits on photos. Feather has no filled heart, so the
 * saved state is a red circle behind a white heart.
 */
export function FavouriteButton({ meal }: Props) {
  const { colors, shadows } = useTheme();
  const { isFavourite, toggle } = useFavourite(meal);

  return (
    <PressableScale
      testID={`favourite-toggle-${meal.id}`}
      onPress={toggle}
      hitSlop={SLOP}
      pressedScale={0.9}
      accessibilityRole="button"
      accessibilityState={{ selected: isFavourite }}
      accessibilityLabel={
        isFavourite
          ? `Remove ${meal.name} from favourites`
          : `Save ${meal.name} to favourites`
      }
      style={[
        styles.button,
        // White in both themes: it always sits on a photo.
        {
          backgroundColor: isFavourite
            ? colors.primary
            : palettes.light.surface,
        },
        shadows.sm,
      ]}
    >
      <Icon
        name="heart"
        size={18}
        rawColor={isFavourite ? colors.onPrimary : palettes.light.primary}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
