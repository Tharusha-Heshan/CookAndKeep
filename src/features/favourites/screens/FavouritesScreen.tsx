import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppText, PageHeader, StateView } from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import { selectNotesList } from '@/features/notes/notesSlice';
import type { FavouritesScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';
import { CookbookRow } from '../components/CookbookRow';
import { favouriteRemoved, selectFavouritesList } from '../favouritesSlice';

type Tab = 'saved' | 'notes';

/**
 * The user's cookbook: recipes they saved, and recipes they wrote notes or
 * added photos for. The two are independent, so each gets its own list.
 */
export function FavouritesScreen({
  navigation,
}: FavouritesScreenProps<'Favourites'>) {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavouritesList);
  const notes = useAppSelector(selectNotesList);
  const { colors, spacing, radius } = useTheme();
  const [tab, setTab] = useState<Tab>('saved');

  const openDetails = useCallback(
    (mealId: string) => navigation.navigate('Details', { mealId }),
    [navigation],
  );
  const remove = useCallback(
    (mealId: string) => dispatch(favouriteRemoved(mealId)),
    [dispatch],
  );
  const browse = () => navigation.navigate('HomeTab', { screen: 'Home' });

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'saved', label: 'Saved', count: favourites.length },
    { key: 'notes', label: 'Notes', count: notes.length },
  ];
  const data: MealSummary[] = tab === 'saved' ? favourites : notes;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <PageHeader title="My cookbook" />

      {/* ---------- Saved | Notes ---------- */}
      <View
        style={[
          styles.segments,
          {
            marginHorizontal: spacing.lg,
            marginBottom: spacing.sm,
            padding: spacing.xs,
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
          },
        ]}
        accessibilityRole="tablist"
      >
        {tabs.map(t => {
          const active = t.key === tab;
          return (
            <Pressable
              key={t.key}
              testID={`cookbook-tab-${t.key}`}
              onPress={() => setTab(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${t.label}, ${t.count}`}
              style={[
                styles.segment,
                {
                  borderRadius: radius.md - spacing.xs,
                  backgroundColor: active ? colors.surface : 'transparent',
                  gap: spacing.xs,
                },
              ]}
            >
              <AppText
                variant="label"
                color={active ? 'text' : 'textSecondary'}
              >
                {t.label}
              </AppText>
              <AppText
                variant="caption"
                color="textMuted"
                style={styles.tabular}
              >
                {t.count}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {data.length === 0 ? (
        tab === 'saved' ? (
          <StateView
            kind="empty"
            icon="heart"
            title="No saved recipes yet"
            message="Tap the heart on any recipe to keep it here"
            action={{ title: 'Browse recipes', onPress: browse }}
          />
        ) : (
          <StateView
            kind="empty"
            icon="edit-3"
            title="No notes yet"
            message="Open any recipe to write a note or add photos of your dish"
            action={{ title: 'Browse recipes', onPress: browse }}
          />
        )
      ) : (
        <FlatList
          testID={tab === 'saved' ? 'favourites-list' : 'notes-list'}
          contentContainerStyle={[
            styles.content,
            { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
          ]}
          data={data}
          keyExtractor={m => m.id}
          ItemSeparatorComponent={() => (
            <View
              style={[styles.separator, { backgroundColor: colors.border }]}
            />
          )}
          renderItem={({ item }) => (
            <CookbookRow
              meal={item}
              onPress={openDetails}
              onRemove={tab === 'saved' ? remove : undefined}
              testPrefix={tab === 'saved' ? 'favourite' : 'note'}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  separator: { height: StyleSheet.hairlineWidth },
  segments: { flexDirection: 'row' },
  segment: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabular: { fontVariant: ['tabular-nums'] },
});
