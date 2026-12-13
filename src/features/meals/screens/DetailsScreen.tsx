import React, { useLayoutEffect, useRef } from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StateView } from '@/components/ui';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { PersonalNotesSection } from '@/features/notes/components/PersonalNotesSection';
import type { DetailsParams } from '@/navigation/types';
import { getErrorMessage } from '@/services/http/errors';
import { useTheme } from '@/theme';
import { useGetMealByIdQuery } from '../api/mealsApi';
import { MealInfo } from '../components/MealInfo';
import { thumbnail } from '../utils/mappers';

type DetailsRoute = RouteProp<{ Details: DetailsParams }, 'Details'>;

/** Height of the header row that holds the back and heart buttons. */
const BAR_HEIGHT = 60;

/**
 * Used by both the Home and Favourites stacks. It only receives `mealId`
 * through route params and loads the recipe itself.
 *
 * Layout: the photo runs edge to edge under a transparent header, and the
 * recipe sits on a sheet that overlaps the bottom of the photo.
 */
export function DetailsScreen() {
  const { mealId } = useRoute<DetailsRoute>().params;
  const navigation = useNavigation();
  const { colors, spacing, radius } = useTheme();
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scrollY = useRef(new Animated.Value(0)).current;

  // Bar behind the status bar and the floating back/heart buttons.
  const barHeight = top + BAR_HEIGHT;
  // The hero is square (capped at 480): fade the bar in as the photo
  // scrolls out from under it.
  const heroHeight = Math.min(width, 480);
  const scrimOpacity = scrollY.interpolate({
    inputRange: [heroHeight - barHeight - 48, heroHeight - barHeight],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const {
    data: meal,
    error,
    isLoading,
    isError,
    refetch,
  } = useGetMealByIdQuery(mealId);

  useLayoutEffect(() => {
    if (meal) {
      navigation.setOptions({
        headerRight: () => <FavouriteButton meal={meal} />,
      });
    }
  }, [navigation, meal]);

  const body = () => {
    if (isLoading) {
      return <StateView kind="loading" message="Loading recipe…" />;
    }
    if (isError) {
      return (
        <StateView
          kind="error"
          message={getErrorMessage(error)}
          onRetry={refetch}
        />
      );
    }
    if (!meal) {
      return (
        <StateView
          kind="empty"
          icon="alert-circle"
          title="Recipe not found"
          message="This recipe may have been removed from TheMealDB"
          action={{ title: 'Go back', onPress: () => navigation.goBack() }}
        />
      );
    }
    return (
      <Animated.ScrollView
        testID="details-scroll"
        contentContainerStyle={{ paddingBottom: spacing.xxxl }}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
      >
        <Image
          source={{ uri: thumbnail(meal.thumb, 'large') }}
          style={[styles.hero, { backgroundColor: colors.surfaceAlt }]}
          resizeMode="cover"
          accessibilityLabel={`Photo of ${meal.name}`}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              marginTop: -radius.xl,
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.xl,
            },
          ]}
        >
          <MealInfo
            meal={meal}
            afterMethod={<PersonalNotesSection meal={meal} />}
          />
        </View>
      </Animated.ScrollView>
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      {body()}
      {/* Keeps scrolled text off the status bar and away from the buttons. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.scrim,
          {
            height: barHeight,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            opacity: meal ? scrimOpacity : 0,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { width: '100%', aspectRatio: 1, maxHeight: 480 },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheet: { width: '100%', maxWidth: 760, alignSelf: 'center' },
});
