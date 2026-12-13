import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeOut, ReduceMotion } from 'react-native-reanimated';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppText, Button, Icon, PressableScale } from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import {
  enterUp,
  MIN_TOUCH,
  motion,
  palettes,
  popIn,
  smoothLayout,
  useTheme,
} from '@/theme';
import { usePhotoActions } from '../hooks/usePhotoActions';
import { noteSaved, noteTextDeleted, selectNoteById } from '../notesSlice';
import { photoUri } from '../services/photoFiles';
import { MAX_PHOTOS } from '../types';
import { NoteEditor } from './NoteEditor';

interface Props {
  meal: MealSummary;
  /** Bumped by the screen's "Add note" action to open the editor. */
  editRequest?: number;
}

const layout = smoothLayout;
const tileIn = popIn();
const tileOut = FadeOut.duration(motion.fast).reduceMotion(ReduceMotion.System);

const COLUMNS = 3;
/** Remove button on a photo: small circle, 48dp touch area via hitSlop. */
const REMOVE_SIZE = 28;

/**
 * The user's own note and up to five photos for a recipe. Works for any
 * recipe; saving it as a favourite is a separate choice.
 */
export function PersonalNotesSection({ meal, editRequest = 0 }: Props) {
  const dispatch = useAppDispatch();
  const note = useAppSelector(s => selectNoteById(s, meal.id));
  const { colors, spacing, radius, shadows } = useTheme();
  const [editing, setEditing] = useState(false);
  const [gridWidth, setGridWidth] = useState(0);
  const photo = usePhotoActions(meal);
  const photos = note?.photos ?? [];

  useEffect(() => {
    if (editRequest > 0) {
      setEditing(true);
    }
  }, [editRequest]);

  const gap = spacing.sm;
  const tile = gridWidth > 0 ? (gridWidth - gap * (COLUMNS - 1)) / COLUMNS : 0;

  const confirmDeleteNote = () =>
    Alert.alert('Delete note?', 'Your note for this recipe will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => dispatch(noteTextDeleted(meal.id)),
      },
    ]);

  return (
    <Animated.View
      layout={layout}
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.xl,
          gap: spacing.xl,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
        shadows.sm,
      ]}
      testID="notes-section"
    >
      <View style={[styles.row, { gap: spacing.md }]}>
        <View
          style={[
            styles.badge,
            { backgroundColor: colors.primaryTint, borderRadius: radius.md },
          ]}
        >
          <Icon name="book-open" size={20} rawColor={colors.primaryText} />
        </View>
        <AppText variant="title" accessibilityRole="header" style={styles.flex}>
          My note & photos
        </AppText>
      </View>
      <View style={{ marginTop: -spacing.md }}>
        <AppText color="textSecondary">
          Only you can see these. They stay on this device.
        </AppText>
      </View>

      {/* ---------- Note ---------- */}
      {editing ? (
        <Animated.View entering={enterUp()} layout={layout}>
          <NoteEditor
            initialNote={note?.text}
            onCancel={() => setEditing(false)}
            onSave={text => {
              dispatch(noteSaved({ meal, text }));
              setEditing(false);
            }}
          />
        </Animated.View>
      ) : note?.text ? (
        <Animated.View
          entering={enterUp()}
          layout={layout}
          style={{ gap: spacing.sm }}
        >
          <View
            style={[
              styles.quote,
              {
                borderLeftColor: colors.primary,
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.sm,
                padding: spacing.md,
              },
            ]}
          >
            <AppText testID="note-text">{note.text}</AppText>
          </View>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Button
              title="Edit note"
              icon="edit-2"
              variant="ghost"
              onPress={() => setEditing(true)}
              style={styles.flex}
            />
            <Button
              title="Delete"
              icon="trash-2"
              variant="danger"
              onPress={confirmDeleteNote}
              style={styles.flex}
            />
          </View>
        </Animated.View>
      ) : (
        <Button
          testID="note-add"
          title="Write a note"
          icon="edit-3"
          variant="secondary"
          onPress={() => setEditing(true)}
        />
      )}

      {/* ---------- Photos ---------- */}
      <View style={{ gap: spacing.md }}>
        <View style={styles.spread}>
          <AppText variant="subtitle">Photos</AppText>
          <AppText variant="caption" color="textMuted" style={styles.tabular}>
            {photos.length} of {MAX_PHOTOS}
          </AppText>
        </View>
        <View
          style={[styles.grid, { gap }]}
          onLayout={e => setGridWidth(e.nativeEvent.layout.width)}
        >
          {tile > 0 &&
            photos.map((file, i) => (
              <Animated.View
                key={file}
                entering={tileIn}
                exiting={tileOut}
                layout={layout}
              >
                <Image
                  testID={`note-photo-${i}`}
                  source={{ uri: photoUri(file) }}
                  style={{
                    width: tile,
                    height: tile,
                    borderRadius: radius.md,
                    backgroundColor: colors.surfaceAlt,
                  }}
                  resizeMode="cover"
                  accessibilityLabel={`Your photo ${i + 1} of ${meal.name}`}
                />
                <PressableScale
                  onPress={() => photo.remove(file)}
                  hitSlop={(MIN_TOUCH - REMOVE_SIZE) / 2}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove photo ${i + 1}`}
                  style={[styles.remove, { margin: spacing.xs }, shadows.sm]}
                >
                  <Icon
                    name="x"
                    size={14}
                    rawColor={palettes.light.onImageInk}
                  />
                </PressableScale>
              </Animated.View>
            ))}
          {tile > 0 && photo.remaining > 0 ? (
            <Animated.View layout={layout}>
              <PressableScale
                testID="photo-add"
                onPress={photo.add}
                disabled={photo.busy}
                accessibilityRole="button"
                accessibilityLabel="Add a photo"
                accessibilityState={{ busy: photo.busy }}
                style={[
                  styles.addTile,
                  {
                    width: tile,
                    height: tile,
                    borderRadius: radius.md,
                    borderColor: colors.primaryText,
                    backgroundColor: colors.primaryTint,
                    gap: spacing.xs,
                  },
                ]}
              >
                {photo.busy ? (
                  <ActivityIndicator color={colors.primaryText} />
                ) : (
                  <>
                    <Icon name="camera" size={20} color="primaryText" />
                    <AppText variant="caption" color="primaryText">
                      Add photo
                    </AppText>
                  </>
                )}
              </PressableScale>
            </Animated.View>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  spread: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  flex: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  remove: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: REMOVE_SIZE,
    height: REMOVE_SIZE,
    borderRadius: REMOVE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palettes.light.onImage,
  },
  badge: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quote: { borderLeftWidth: 3 },
});
