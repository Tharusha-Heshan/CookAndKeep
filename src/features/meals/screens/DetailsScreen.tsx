import React, { useLayoutEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeInDown,
  FadeOutDown,
  interpolate,
  ReduceMotion,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useAppSelector } from '@/app/hooks';
import { AppText, Button, Skeleton, StateView } from '@/components/ui';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { PersonalNotesSection } from '@/features/notes/components/PersonalNotesSection';
import { usePhotoActions } from '@/features/notes/hooks/usePhotoActions';
import { selectNoteById } from '@/features/notes/notesSlice';
import type { DetailsParams } from '@/navigation/types';
import { getErrorMessage } from '@/services/http/errors';
import { enterUp, EASE_OUT, motion, useTheme } from '@/theme';
import { useGetMealByIdQuery } from '../api/mealsApi';
import { MealInfo } from '../components/MealInfo';
import type { MealDetail } from '../types';
import { thumbnail } from '../utils/mappers';

type DetailsRoute = RouteProp<{ Details: DetailsParams }, 'Details'>;

/** Height of the header row that holds the back and heart buttons. */
const BAR_HEIGHT = 60;

/**
 * Used by both the Home and Favourites stacks. It only receives `mealId`
 * through route params and loads the recipe itself.
 *
 * Layout: the photo runs edge to edge under a transparent header and moves
 * at half speed (parallax), stretching on overscroll. The recipe sits on a
 * sheet that rises over the photo. A bar with the recipe title fades in
 * once the photo has scrolled away.
 */
export function DetailsScreen() {
  const { mealId } = useRoute<DetailsRoute>().params;
  const navigation = useNavigation();
  const { colors, spacing, radius } = useTheme();
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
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

  const heroHeight = Math.min(width, 480);

  if (isLoading) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <Skeleton height={heroHeight} radius={0} />
        <View
          style={{
            padding: spacing.lg,
            gap: spacing.md,
            marginTop: -radius.xl,
            backgroundColor: colors.background,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
          }}
        >
          <Skeleton width="80%" height={30} />
          <Skeleton width="45%" height={16} />
          <Skeleton height={16} style={{ marginTop: spacing.xl }} />
          <Skeleton height={16} />
          <Skeleton width="70%" height={16} />
        </View>
      </View>
    );
  }
  if (isError || !meal) {
    return (
      <View
        style={[
          styles.flex,
          { backgroundColor: colors.background, paddingTop: top + BAR_HEIGHT },
        ]}
      >
        {isError ? (
          <StateView
            kind="error"
            message={getErrorMessage(error)}
            onRetry={refetch}
          />
        ) : (
          <StateView
            kind="empty"
            icon="alert-circle"
            title="Recipe not found"
            message="This recipe may have been removed from TheMealDB."
            action={{ title: 'Go back', onPress: () => navigation.goBack() }}
          />
        )}
      </View>
    );
  }
  return <Recipe meal={meal} heroHeight={heroHeight} />;
}

function Recipe({
  meal,
  heroHeight,
}: {
  meal: MealDetail;
  heroHeight: number;
}) {
  const { colors, spacing, radius, shadows } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  const notesY = useSharedValue(Number.MAX_SAFE_INTEGER);
  const [barVisible, setBarVisible] = useState(true);
  const [editRequest, setEditRequest] = useState(0);
  const photo = usePhotoActions(meal);
  const hasNoteText = useAppSelector(s => !!selectNoteById(s, meal.id)?.text);

  // Bar behind the status bar and the floating back/heart buttons.
  const barHeight = top + BAR_HEIGHT;

  const onScroll = useAnimatedScrollHandler(e => {
    scrollY.value = e.contentOffset.y;
  });

  // Hide the bottom action bar once the notes section itself is on screen.
  useAnimatedReaction(
    () => scrollY.value + windowHeight - 120 < notesY.value,
    (show, prev) => {
      if (show !== prev) {
        scheduleOnRN(setBarVisible, show);
      }
    },
  );

  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      // Half-speed parallax while scrolling down…
      {
        translateY: interpolate(
          scrollY.value,
          [-heroHeight, 0, heroHeight],
          [-heroHeight / 2, 0, heroHeight / 2],
          Extrapolation.CLAMP,
        ),
      },
      // …and a stretch when pulled down past the top.
      {
        scale: interpolate(
          scrollY.value,
          [-heroHeight, 0],
          [2, 1],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const fadeStart = heroHeight - barHeight - 56;
  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [fadeStart, fadeStart + 56],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));
  const scrimTitle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [fadeStart, fadeStart + 56],
          [10, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const jumpToNotes = (thenEdit: boolean) => {
    scrollRef.current?.scrollTo({
      y: Math.max(notesY.value - barHeight - spacing.lg, 0),
      animated: true,
    });
    if (thenEdit) {
      setEditRequest(n => n + 1);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <Animated.ScrollView
        ref={scrollRef}
        testID="details-scroll"
        contentContainerStyle={{ paddingBottom: spacing.xxxl * 2 + bottom }}
        scrollEventThrottle={16}
        onScroll={onScroll}
      >
        <Animated.Image
          source={{ uri: thumbnail(meal.thumb, 'large') }}
          style={[
            styles.hero,
            { height: heroHeight, backgroundColor: colors.surfaceAlt },
            heroStyle,
          ]}
          resizeMode="cover"
          accessibilityLabel={`Photo of ${meal.name}`}
        />
        <Animated.View
          entering={FadeInDown.duration(motion.slow + 100)
            .easing(EASE_OUT)
            .withInitialValues({ opacity: 0, transform: [{ translateY: 48 }] })
            .reduceMotion(ReduceMotion.System)}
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
            afterMethod={
              <View
                onLayout={e => {
                  notesY.value = e.nativeEvent.layout.y + heroHeight;
                }}
              >
                <PersonalNotesSection meal={meal} editRequest={editRequest} />
              </View>
            }
          />
        </Animated.View>
      </Animated.ScrollView>

      {/* ---------- Title bar that fades in over the scrolled photo ---------- */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.scrim,
          {
            height: barHeight,
            paddingTop: top,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            paddingHorizontal: 72,
          },
          scrimStyle,
        ]}
      >
        <Animated.View style={scrimTitle}>
          <AppText variant="label" numberOfLines={1} style={styles.center}>
            {meal.name}
          </AppText>
        </Animated.View>
      </Animated.View>

      {/* ---------- Bottom actions, in the thumb zone ---------- */}
      {barVisible ? (
        <Animated.View
          entering={enterUp(2)}
          exiting={FadeOutDown.duration(motion.base).reduceMotion(
            ReduceMotion.System,
          )}
          style={[
            styles.actions,
            {
              bottom: bottom + spacing.lg,
              left: spacing.lg,
              right: spacing.lg,
              gap: spacing.sm,
              padding: spacing.sm,
              borderRadius: radius.lg,
              backgroundColor: colors.surface,
            },
            shadows.lg,
          ]}
        >
          <Button
            testID="details-add-note"
            title={hasNoteText ? 'Edit note' : 'Add note'}
            icon="edit-3"
            variant="secondary"
            onPress={() => jumpToNotes(true)}
            style={styles.flex}
          />
          <Button
            testID="details-add-photo"
            title="Add photo"
            icon="camera"
            loading={photo.busy}
            disabled={photo.remaining === 0}
            onPress={() => {
              jumpToNotes(false);
              photo.add();
            }}
            style={styles.flex}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  hero: { width: '100%' },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheet: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  actions: {
    position: 'absolute',
    flexDirection: 'row',
    maxWidth: 640,
    alignSelf: 'center',
  },
});
