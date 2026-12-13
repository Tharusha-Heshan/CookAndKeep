import React, { useCallback, useEffect, useState } from 'react';
import {
  Keyboard,
  RefreshControl,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { skipToken } from '@reduxjs/toolkit/query';
import { useAppSelector } from '@/app/hooks';
import {
  AppText,
  Avatar,
  Icon,
  PressableScale,
  StateView,
  useScrollY,
} from '@/components/ui';
import { selectUser } from '@/features/auth/authSlice';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useGridColumns } from '@/hooks/useGridColumns';
import type { HomeScreenProps } from '@/navigation/types';
import { getErrorMessage } from '@/services/http/errors';
import { enterUp, fadeIn, useTheme } from '@/theme';
import {
  useGetCategoriesQuery,
  useGetMealsByCategoryQuery,
  useSearchMealsQuery,
} from '../api/mealsApi';
import { CategoryChips } from '../components/CategoryChips';
import { MealCard, MealCardSkeleton } from '../components/MealCard';
import { SearchBar } from '../components/SearchBar';
import type { MealSummary } from '../types';

const MAX_CONTENT_WIDTH = 1200;
const MAX_RECENT = 6;
/** Recent searches live for the session (kept outside React state). */
let recentSearches: string[] = [];

const AnimatedFlatList = Animated.FlatList<MealSummary>;

export function HomeScreen({ navigation }: HomeScreenProps<'Home'>) {
  const { colors, spacing, radius } = useTheme();
  const { top } = useSafeAreaInsets();
  const user = useAppSelector(selectUser);
  const columns = useGridColumns();
  const { width: windowWidth } = useWindowDimensions();
  const { scrollY, onScroll } = useScrollY();

  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [recent, setRecent] = useState(recentSearches);
  const [selectedCategory, setSelectedCategory] = useState<string>();
  const [refreshing, setRefreshing] = useState(false);
  // Header sizes, measured: the title block collapses, search stays pinned.
  const [titleHeight, setTitleHeight] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(0);
  const term = useDebouncedValue(search.trim(), 400);
  const isSearching = term.length > 0;
  const showSuggestions = searchFocused && search.trim().length === 0;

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
  const gap = spacing.lg;
  const cardWidth =
    (contentWidth - spacing.lg * 2 - gap * (columns - 1)) / columns;

  const count = meals.currentData?.length;
  const countText =
    count === undefined
      ? undefined
      : isSearching
      ? `${count} ${count === 1 ? 'result' : 'results'} for “${term}”`
      : `${count} ${activeCategory ?? ''} recipes`;
  // Greets the signed-in user, e.g. "Hi, Emily".
  const greeting = user ? `Hi, ${user.firstName}` : 'Hi there';

  // A new list (or a state view) starts at the top: expand the header again.
  const listKey = `${isSearching ? term : activeCategory}-${showSuggestions}`;
  useEffect(() => {
    scrollY.value = 0;
  }, [listKey, scrollY]);

  const remember = useCallback((q: string) => {
    const t = q.trim();
    if (!t) {
      return;
    }
    recentSearches = [
      t,
      ...recentSearches.filter(r => r.toLowerCase() !== t.toLowerCase()),
    ].slice(0, MAX_RECENT);
    setRecent(recentSearches);
  }, []);

  const openDetails = useCallback(
    (mealId: string) => {
      if (isSearching) {
        remember(term);
      }
      navigation.navigate('Details', { mealId });
    },
    [navigation, isSearching, term, remember],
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

  const pickSuggestion = (q: string) => {
    setSearch(q);
    remember(q);
    Keyboard.dismiss();
  };
  const pickCategory = (name: string) => {
    setSearch('');
    setSelectedCategory(name);
    Keyboard.dismiss();
  };

  // The title block slides up under the status bar; search + chips stay.
  const collapse = Math.max(titleHeight - top, 0);
  const headerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: -interpolate(
          scrollY.value,
          [0, collapse],
          [0, collapse],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [0, collapse * 0.6],
      [1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  const renderItem = useCallback(
    ({ item, index }: { item: MealSummary; index: number }) => (
      <MealCard
        meal={item}
        width={cardWidth}
        index={index}
        onPress={openDetails}
        accessory={<FavouriteButton meal={item} />}
        // Search results mix categories; a category list doesn't.
        showCategory={isSearching}
      />
    ),
    [cardWidth, openDetails, isSearching],
  );

  const below = { paddingTop: headerHeight };

  const renderContent = () => {
    if (showSuggestions) {
      return (
        <ScrollView
          contentContainerStyle={[
            below,
            {
              paddingHorizontal: spacing.lg,
              gap: spacing.xl,
              paddingBottom: spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {recent.length > 0 ? (
            <Animated.View entering={enterUp(0)} style={{ gap: spacing.md }}>
              <AppText variant="caption" color="textMuted">
                Recent searches
              </AppText>
              <View style={[styles.wrap, { gap: spacing.sm }]}>
                {recent.map(r => (
                  <PressableScale
                    key={r}
                    onPress={() => pickSuggestion(r)}
                    accessibilityRole="button"
                    accessibilityLabel={`Search ${r} again`}
                    style={[
                      styles.suggestion,
                      {
                        gap: spacing.sm,
                        paddingHorizontal: spacing.md,
                        borderRadius: radius.pill,
                        backgroundColor: colors.surfaceAlt,
                      },
                    ]}
                  >
                    <Icon name="clock" size={14} color="textMuted" />
                    <AppText>{r}</AppText>
                  </PressableScale>
                ))}
              </View>
            </Animated.View>
          ) : null}
          <Animated.View entering={enterUp(1)} style={{ gap: spacing.md }}>
            <AppText variant="caption" color="textMuted">
              Try something new
            </AppText>
            {['Chicken', 'Pasta', 'Curry', 'Cake'].map(q => (
              <PressableScale
                key={q}
                onPress={() => pickSuggestion(q)}
                accessibilityRole="button"
                accessibilityLabel={`Search ${q}`}
                style={[styles.row, { gap: spacing.md, minHeight: 44 }]}
              >
                <Icon name="search" size={16} color="textMuted" />
                <AppText style={styles.flex}>{q}</AppText>
                <Icon name="arrow-up-left" size={16} color="textMuted" />
              </PressableScale>
            ))}
          </Animated.View>
          {categories.data && categories.data.length > 0 ? (
            <Animated.View entering={enterUp(2)} style={{ gap: spacing.md }}>
              <AppText variant="caption" color="textMuted">
                Browse a category
              </AppText>
              <View style={[styles.wrap, { gap: spacing.sm }]}>
                {categories.data.slice(0, 8).map(c => (
                  <PressableScale
                    key={c.id}
                    onPress={() => pickCategory(c.name)}
                    accessibilityRole="button"
                    accessibilityLabel={`${c.name} recipes`}
                    style={[
                      styles.suggestion,
                      {
                        paddingHorizontal: spacing.md,
                        borderRadius: radius.pill,
                        backgroundColor: colors.primaryTint,
                      },
                    ]}
                  >
                    <AppText color="primaryText">{c.name}</AppText>
                  </PressableScale>
                ))}
              </View>
            </Animated.View>
          ) : null}
        </ScrollView>
      );
    }
    if (!isSearching && categories.isError) {
      return (
        <View style={[styles.flex, below]}>
          <StateView
            kind="error"
            message={getErrorMessage(categories.error)}
            onRetry={categories.refetch}
          />
        </View>
      );
    }
    if (meals.isError) {
      return (
        <View style={[styles.flex, below]}>
          <StateView
            kind="error"
            message={getErrorMessage(meals.error)}
            onRetry={meals.refetch}
          />
        </View>
      );
    }
    // currentData is undefined while a new category/search term is loading.
    if (!meals.currentData) {
      return (
        <View
          testID="state-loading"
          style={[
            below,
            styles.grid,
            {
              gap,
              paddingHorizontal: spacing.lg,
              paddingTop: headerHeight + spacing.xs,
            },
          ]}
        >
          {Array.from({ length: columns * 2 }, (_, i) => (
            <MealCardSkeleton key={i} width={cardWidth} />
          ))}
        </View>
      );
    }
    if (meals.currentData.length === 0) {
      return (
        <View style={[styles.flex, below]}>
          <StateView
            kind="empty"
            icon="search"
            title={
              isSearching ? `No recipes for “${term}”` : 'No recipes here yet'
            }
            message="Try another name, or browse a category instead."
            action={
              isSearching
                ? { title: 'Clear search', onPress: () => setSearch('') }
                : undefined
            }
          />
        </View>
      );
    }
    return (
      <AnimatedFlatList
        testID="meal-list"
        key={`grid-${columns}-${isSearching ? term : activeCategory}`}
        data={meals.currentData}
        numColumns={columns}
        keyExtractor={m => m.id}
        renderItem={renderItem}
        onScroll={onScroll}
        scrollEventThrottle={16}
        columnWrapperStyle={columns > 1 ? { gap } : undefined}
        contentContainerStyle={{
          gap: spacing.lg,
          paddingHorizontal: spacing.lg,
          paddingTop: headerHeight + spacing.xs,
          paddingBottom: spacing.xxl,
        }}
        ListHeaderComponent={
          countText ? (
            <Animated.View entering={fadeIn()}>
              <AppText variant="caption" color="textMuted">
                {countText}
              </AppText>
            </Animated.View>
          ) : undefined
        }
        keyboardDismissMode="on-drag"
        // First tap on a result opens/saves it instead of only closing the keyboard.
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={headerHeight}
            tintColor={colors.primaryText}
            colors={[colors.primary]}
          />
        }
      />
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { maxWidth: MAX_CONTENT_WIDTH }]}>
        {renderContent()}

        {/* ---------- Collapsing header (absolute, over the list) ---------- */}
        <Animated.View
          onLayout={e => setHeaderHeight(e.nativeEvent.layout.height)}
          style={[
            styles.header,
            { backgroundColor: colors.background, paddingBottom: spacing.md },
            headerStyle,
          ]}
        >
          <Animated.View
            onLayout={e => setTitleHeight(e.nativeEvent.layout.height)}
            style={[
              styles.row,
              {
                paddingTop: top + spacing.xl,
                paddingHorizontal: spacing.lg,
                paddingBottom: spacing.lg,
                gap: spacing.md,
              },
              titleStyle,
            ]}
          >
            <View style={styles.flex}>
              <AppText color="textSecondary">{greeting}</AppText>
              <AppText
                variant="display"
                accessibilityRole="header"
                testID="home-title"
                accessibilityLabel={`Discover. ${greeting}`}
              >
                What’s cooking?
              </AppText>
            </View>
            <PressableScale
              onPress={() => navigation.navigate('ProfileTab')}
              accessibilityRole="button"
              accessibilityLabel={
                user ? `Open profile for ${user.firstName}` : 'Open profile'
              }
              hitSlop={4}
            >
              <Avatar
                size={48}
                name={user ? `${user.firstName} ${user.lastName}` : undefined}
              />
            </PressableScale>
          </Animated.View>
          <View style={{ gap: spacing.md }}>
            <View style={{ paddingHorizontal: spacing.lg }}>
              <SearchBar
                value={search}
                onChangeText={setSearch}
                onFocusChange={setSearchFocused}
                onSubmit={() => remember(search)}
              />
            </View>
            {isSearching || showSuggestions ? null : (
              <CategoryChips
                categories={categories.data ?? []}
                selected={activeCategory}
                onSelect={setSelectedCategory}
                inset={spacing.lg}
              />
            )}
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flex: 1, width: '100%', alignSelf: 'center' },
  header: { position: 'absolute', top: 0, left: 0, right: 0 },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
  },
});
