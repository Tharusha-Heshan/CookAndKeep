import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Icon, PressableScale } from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import { MIN_TOUCH, palettes, timing, useTheme } from '@/theme';
import { useFavourite } from '../hooks/useFavourite';

interface Props {
  meal: MealSummary;
}

/** Visible circle; hitSlop brings the touch area up to the 48dp minimum. */
const SIZE = 40;
const SLOP = (MIN_TOUCH - SIZE) / 2;
/** Fixed colours: the button always sits on a photo, in both themes. */
const WHITE = palettes.light.onImage;

/**
 * Heart toggle that sits on photos. Saving is the app's peak moment: the
 * circle floods brand red and the heart gives one small pop.
 */
export function FavouriteButton({ meal }: Props) {
  const { colors, shadows } = useTheme();
  const { isFavourite, toggle } = useFavourite(meal);
  const saved = useSharedValue(isFavourite ? 1 : 0);
  const pop = useSharedValue(1);
  const mounted = useRef(false);

  useEffect(() => {
    saved.value = withTiming(isFavourite ? 1 : 0, timing());
    // Pop only on a real change, not on first render.
    if (mounted.current && isFavourite) {
      pop.value = withSequence(
        withTiming(1.15, timing(120)),
        withTiming(1, timing(180)),
      );
    }
    mounted.current = true;
  }, [isFavourite, saved, pop]);

  const circle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      saved.value,
      [0, 1],
      [WHITE, colors.brand],
    ),
  }));
  const heart = useAnimatedStyle(() => ({
    transform: [{ scale: pop.value }],
  }));

  return (
    <PressableScale
      testID={`favourite-toggle-${meal.id}`}
      onPress={toggle}
      hitSlop={SLOP}
      pressedScale={0.88}
      accessibilityRole="button"
      accessibilityState={{ selected: isFavourite }}
      accessibilityLabel={
        isFavourite
          ? `Remove ${meal.name} from favourites`
          : `Save ${meal.name} to favourites`
      }
      style={shadows.md}
    >
      <Animated.View style={[styles.button, circle]}>
        <Animated.View style={heart}>
          <Icon
            name="heart"
            size={18}
            rawColor={isFavourite ? WHITE : colors.brand}
          />
        </Animated.View>
      </Animated.View>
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
