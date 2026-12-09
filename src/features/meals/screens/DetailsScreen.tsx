import React, { useLayoutEffect } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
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

/**
 * Used by both the Home and Favourites stacks. It only receives `mealId`
 * through route params and loads the recipe itself.
 */
export function DetailsScreen() {
  const { mealId } = useRoute<DetailsRoute>().params;
  const navigation = useNavigation();
  const { colors, spacing } = useTheme();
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
        title: meal.name,
        headerRight: () => <FavouriteButton meal={meal} />,
      });
    }
  }, [navigation, meal]);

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
        message="This recipe may have been removed from TheMealDB."
        action={{ title: 'Go back', onPress: () => navigation.goBack() }}
      />
    );
  }

  return (
    <ScrollView
      testID="details-scroll"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <Image
        source={{ uri: thumbnail(meal.thumb, 'large') }}
        style={[styles.hero, { backgroundColor: colors.surfaceAlt }]}
        resizeMode="cover"
        accessibilityLabel={`Photo of ${meal.name}`}
      />
      <View style={[styles.body, { padding: spacing.lg, gap: spacing.xl }]}>
        <MealInfo
          meal={meal}
          afterHeader={<PersonalNotesSection meal={meal} />}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', aspectRatio: 16 / 11, maxHeight: 420 },
  body: { width: '100%', maxWidth: 760, alignSelf: 'center' },
});
