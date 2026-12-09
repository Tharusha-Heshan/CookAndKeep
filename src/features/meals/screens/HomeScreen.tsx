import React, { useCallback, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { skipToken } from '@reduxjs/toolkit/query';
import { AppText, StateView } from '@/components/ui';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useGridColumns } from '@/hooks/useGridColumns';
import type { HomeScreenProps } from '@/navigation/types';
import { getErrorMessage } from '@/services/http/errors';
import { useTheme } from '@/theme';
import {
  useGetCategoriesQuery,
  useGetMealsByCategoryQuery,
  useSearchMealsQuery,
} from '../api/mealsApi';
import { CategoryChips } from '../components/CategoryChips';
import { MealCard } from '../components/MealCard';
import { SearchBar } from '../components/SearchBar';
import type { MealSummary } from '../types';

const MAX_CONTENT_WIDTH = 1200;

export function HomeScreen({ navigation }: HomeScreenProps<'Home'>) {
  const { colors, spacing } = useTheme();
  const columns = useGridColumns();
  const { width: windowWidth } = useWindowDimensions();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>();
  const [refreshing, setRefreshing] = useState(false);
  const term = useDebouncedValue(search.trim(), 400);
  const isSearching = term.length > 0;

  const categories = useGetCategoriesQuery();
  // Default to the first category once the list has loaded.
  const activeCategory = selectedCategory ?? categories.data?.[0]?.name;

  const byCategory = useGetMealsByCategoryQuery(
    !isSearching && activeCategory ? activeCategory : skipToken,
  );
  const bySearch = useSearchMealsQuery(isSearching ? term : skipToken);
  const meals = isSearching ? bySearch : byCategory;

  // Card width from the window width, so the grid fits any screen size.
  const contentWidth = Math.min(windowWidth, MAX_CONTENT_WIDTH);
  const cardWidth =
    (contentWidth - spacing.lg * 2 - spacing.md * (columns - 1)) / columns;

  const openDetails = useCallback(
    (mealId: string) => navigation.navigate('Details', { mealId }),
    [navigation],
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        meals.refetch(),
        categories.isError ? categories.refetch() : undefined,
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: MealSummary }) => (
      <MealCard
        meal={item}
        width={cardWidth}
        onPress={openDetails}
        accessory={<FavouriteButton meal={item} />}
      />
    ),
    [cardWidth, openDetails],
  );

  const renderContent = () => {
    if (!isSearching && categories.isError) {
      return (
        <StateView
          kind="error"
          message={getErrorMessage(categories.error)}
          onRetry={categories.refetch}
        />
      );
    }
    if (meals.isError) {
      return (
        <StateView
          kind="error"
          message={getErrorMessage(meals.error)}
          onRetry={meals.refetch}
        />
      );
    }
    // currentData is undefined while a new category/search term is loading.
    if (!meals.currentData) {
      return <StateView kind="loading" message="Finding recipes…" />;
    }
    if (meals.currentData.length === 0) {
      return (
        <StateView
          kind="empty"
          icon="search"
          title={
            isSearching ? `No recipes for “${term}”` : 'No recipes here yet'
          }
          message="Try another name or browse a category."
          action={
            isSearching
              ? { title: 'Clear search', onPress: () => setSearch('') }
              : undefined
          }
        />
      );
    }
    return (
      <FlatList
        testID="meal-list"
        key={`grid-${columns}`}
        data={meals.currentData}
        numColumns={columns}
        keyExtractor={m => m.id}
        renderItem={renderItem}
        columnWrapperStyle={columns > 1 ? { gap: spacing.md } : undefined}
        contentContainerStyle={{
          gap: spacing.md,
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.xl,
        }}
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { maxWidth: MAX_CONTENT_WIDTH }]}>
        <View
          style={{
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.md,
            gap: spacing.sm,
          }}
        >
          <SearchBar value={search} onChangeText={setSearch} />
          {isSearching ? (
            <AppText variant="caption" color="textMuted">
              Searching all recipes
            </AppText>
          ) : (
            <CategoryChips
              categories={categories.data ?? []}
              selected={activeCategory}
              onSelect={setSelectedCategory}
            />
          )}
        </View>
        <View style={[styles.flex, { paddingTop: spacing.sm }]}>
          {renderContent()}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flex: 1, width: '100%', alignSelf: 'center' },
});
