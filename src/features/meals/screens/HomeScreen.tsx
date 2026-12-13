import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { skipToken } from '@reduxjs/toolkit/query';
import { useAppSelector } from '@/app/hooks';
import { Icon, PageHeader, PressableScale, StateView } from '@/components/ui';
import { selectUser } from '@/features/auth/authSlice';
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
  const user = useAppSelector(selectUser);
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
    (contentWidth - spacing.lg * 2 - spacing.lg * (columns - 1)) / columns;

  // A quiet count from the data on screen, e.g. "42 Beef recipes".
  const count = meals.currentData?.length;
  const caption =
    count === undefined
      ? undefined
      : isSearching
      ? `${count} ${count === 1 ? 'result' : 'results'} for “${term}”`
      : `${count} ${activeCategory ?? ''} recipes`;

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
        // Search results mix categories; a category list doesn't.
        showCategory={isSearching}
      />
    ),
    [cardWidth, openDetails, isSearching],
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
        columnWrapperStyle={columns > 1 ? { gap: spacing.lg } : undefined}
        contentContainerStyle={{
          gap: spacing.xl,
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.xs,
          paddingBottom: spacing.xxl,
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
        <PageHeader
          title="Discover"
          caption={caption}
          testID="home-title"
          right={
            <PressableScale
              onPress={() => navigation.navigate('ProfileTab')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              hitSlop={4}
              style={[styles.avatar, { backgroundColor: colors.surfaceAlt }]}
            >
              {user?.image ? (
                <Image
                  source={{ uri: user.image }}
                  style={styles.avatar}
                  accessibilityIgnoresInvertColors
                />
              ) : (
                <Icon name="user" size={20} color="textMuted" />
              )}
            </PressableScale>
          }
        />
        <View style={{ gap: spacing.md }}>
          <View style={{ paddingHorizontal: spacing.lg }}>
            <SearchBar value={search} onChangeText={setSearch} />
          </View>
          {isSearching ? null : (
            <CategoryChips
              categories={categories.data ?? []}
              selected={activeCategory}
              onSelect={setSelectedCategory}
              inset={spacing.lg}
            />
          )}
        </View>
        <View style={[styles.flex, { paddingTop: spacing.lg }]}>
          {renderContent()}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flex: 1, width: '100%', alignSelf: 'center' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
