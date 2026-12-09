import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppText, StateView } from '@/components/ui';
import type { FavouritesScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';
import { FavouriteRow } from '../components/FavouriteRow';
import { favouriteRemoved, selectFavouritesList } from '../favouritesSlice';
import type { Favourite } from '../types';
import { confirmRemoveFavourite } from '../utils/confirmRemove';

export function FavouritesScreen({
  navigation,
}: FavouritesScreenProps<'Favourites'>) {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavouritesList);
  const { colors, spacing } = useTheme();

  const openDetails = useCallback(
    (mealId: string) => navigation.navigate('Details', { mealId }),
    [navigation],
  );

  const remove = useCallback(
    (favourite: Favourite) =>
      confirmRemoveFavourite(favourite, () =>
        dispatch(favouriteRemoved(favourite.id)),
      ),
    [dispatch],
  );

  if (favourites.length === 0) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <StateView
          kind="empty"
          icon="heart"
          title="No favourites yet"
          message="Tap the heart on any recipe to save it here, then add your own notes and photos."
          action={{
            title: 'Browse recipes',
            onPress: () => navigation.navigate('HomeTab', { screen: 'Home' }),
          }}
        />
      </View>
    );
  }

  return (
    <FlatList
      testID="favourites-list"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { padding: spacing.lg, gap: spacing.md },
      ]}
      data={favourites}
      keyExtractor={f => f.id}
      ListHeaderComponent={
        <AppText color="textMuted">
          {favourites.length} saved{' '}
          {favourites.length === 1 ? 'recipe' : 'recipes'}
        </AppText>
      }
      renderItem={({ item }) => (
        <FavouriteRow
          favourite={item}
          onPress={openDetails}
          onRemove={remove}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center' },
});
