import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeOutLeft, ReduceMotion } from 'react-native-reanimated';
import { useAppSelector } from '@/app/hooks';
import {
  PageHeader,
  SegmentedControl,
  StateView,
  TopBar,
  useScrollY,
} from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import { selectNotesList } from '@/features/notes/notesSlice';
import type { FavouritesScreenProps } from '@/navigation/types';
import { enterUp, motion, smoothLayout, useTheme } from '@/theme';
import { CookbookRow } from '../components/CookbookRow';
import { selectFavouritesList } from '../favouritesSlice';
import { useRemoveFavourite } from '../hooks/useFavourite';

type Tab = 'saved' | 'notes';

const AnimatedFlatList = Animated.FlatList<MealSummary>;
const itemLayout = smoothLayout;
const rowOut = FadeOutLeft.duration(motion.base).reduceMotion(
  ReduceMotion.System,
);

/**
 * The user's cookbook: recipes they saved, and recipes they wrote notes or
 * added photos for. The two are independent, so each gets its own list.
 */
export function FavouritesScreen({
  navigation,
}: FavouritesScreenProps<'Favourites'>) {
  const favourites = useAppSelector(selectFavouritesList);
  const notes = useAppSelector(selectNotesList);
  const { colors, spacing } = useTheme();
  const [tab, setTab] = useState<Tab>('saved');
  const { scrollY, onScroll } = useScrollY();
  const removeFavourite = useRemoveFavourite();

  const openDetails = useCallback(
    (mealId: string) => navigation.navigate('Details', { mealId }),
    [navigation],
  );
  const remove = useCallback(
    (mealId: string) => {
      const meal = favourites.find(f => f.id === mealId);
      removeFavourite(mealId, meal?.name ?? 'recipe');
    },
    [favourites, removeFavourite],
  );
  const browse = () => navigation.navigate('HomeTab', { screen: 'Home' });

  const data: MealSummary[] = tab === 'saved' ? favourites : notes;

  const header = (
    <View style={{ paddingBottom: spacing.lg }}>
      <PageHeader
        title="My cookbook"
        caption="Recipes you’ve saved and the notes you’ve kept"
        scrollY={scrollY}
      />
      <View style={{ paddingHorizontal: spacing.lg }}>
        <SegmentedControl
          value={tab}
          onChange={key => {
            scrollY.value = 0;
            setTab(key);
          }}
          segments={[
            {
              key: 'saved',
              label: 'Saved',
              count: favourites.length,
              testID: 'cookbook-tab-saved',
            },
            {
              key: 'notes',
              label: 'Notes',
              count: notes.length,
              testID: 'cookbook-tab-notes',
            },
          ]}
        />
      </View>
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <AnimatedFlatList
        key={tab}
        testID={tab === 'saved' ? 'favourites-list' : 'notes-list'}
        data={data}
        keyExtractor={m => m.id}
        onScroll={onScroll}
        scrollEventThrottle={16}
        ListHeaderComponent={header}
        itemLayoutAnimation={itemLayout}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: spacing.xxl,
            gap: spacing.md,
            flexGrow: 1,
          },
        ]}
        ListEmptyComponent={
          tab === 'saved' ? (
            <StateView
              kind="empty"
              icon="heart"
              title="No saved recipes yet"
              message="Tap the heart on any recipe and it will wait for you here."
              action={{ title: 'Browse recipes', onPress: browse }}
            />
          ) : (
            <StateView
              kind="empty"
              icon="edit-3"
              title="No notes yet"
              message="Open any recipe to write a note or add photos of your dish."
              action={{ title: 'Browse recipes', onPress: browse }}
            />
          )
        }
        renderItem={({ item, index }) => (
          <Animated.View
            entering={index < 10 ? enterUp(index) : undefined}
            exiting={rowOut}
            style={{ paddingHorizontal: spacing.lg }}
          >
            <CookbookRow
              meal={item}
              onPress={openDetails}
              onRemove={tab === 'saved' ? remove : undefined}
              testPrefix={tab === 'saved' ? 'favourite' : 'note'}
            />
          </Animated.View>
        )}
      />
      <TopBar title="My cookbook" scrollY={scrollY} threshold={72} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center' },
});
