import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppText, Button, Icon, PressableScale } from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import { MIN_TOUCH, palettes, useTheme } from '@/theme';
import { usePhotoActions } from '../hooks/usePhotoActions';
import { noteSaved, noteTextDeleted, selectNoteById } from '../notesSlice';
import { photoUri } from '../services/photoFiles';
import { MAX_PHOTOS } from '../types';
import { NoteEditor } from './NoteEditor';

interface Props {
  meal: MealSummary;
}

const COLUMNS = 3;
/** Remove button on a photo: small circle, 48dp touch area via hitSlop. */
const REMOVE_SIZE = 28;

/**
 * The user's own note and up to five photos for a recipe. Works for any
 * recipe; saving it as a favourite is a separate choice.
 */
export function PersonalNotesSection({ meal }: Props) {
  const dispatch = useAppDispatch();
  const note = useAppSelector(s => selectNoteById(s, meal.id));
  const { colors, spacing, radius, shadows } = useTheme();
  const [editing, setEditing] = useState(false);
  const [gridWidth, setGridWidth] = useState(0);
  const photo = usePhotoActions(meal);
  const photos = note?.photos ?? [];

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
    <View
      style={{
        backgroundColor: colors.surfaceAlt,
        borderRadius: radius.lg,
        padding: spacing.lg,
        gap: spacing.xl,
      }}
      testID="notes-section"
    >
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" accessibilityRole="header">
          My note & photos
        </AppText>
        <AppText color="textSecondary">
          Only you can see these. They stay on this device.
        </AppText>
      </View>

      {/* ---------- Note ---------- */}
      {editing ? (
        <NoteEditor
          initialNote={note?.text}
          onCancel={() => setEditing(false)}
          onSave={text => {
            dispatch(noteSaved({ meal, text }));
            setEditing(false);
          }}
        />
      ) : note?.text ? (
        <View style={{ gap: spacing.sm }}>
          <View
            style={[
              styles.quote,
              {
                borderLeftColor: colors.primary,
                backgroundColor: colors.surface,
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
        </View>
      ) : (
        <Button
          testID="note-add"
          title="Write a note"
          icon="edit-3"
          variant="ghost"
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
              <View key={file}>
                <Image
                  testID={`note-photo-${i}`}
                  source={{ uri: photoUri(file) }}
                  style={{
                    width: tile,
                    height: tile,
                    borderRadius: radius.md,
                    backgroundColor: colors.surface,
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
                  <Icon name="x" size={14} rawColor={palettes.light.text} />
                </PressableScale>
              </View>
            ))}
          {tile > 0 && photo.remaining > 0 ? (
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
                  borderColor: colors.textMuted,
                  gap: spacing.xs,
                },
              ]}
            >
              {photo.busy ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <>
                  <Icon name="camera" size={20} color="textSecondary" />
                  <AppText variant="caption" color="textSecondary">
                    Add photo
                  </AppText>
                </>
              )}
            </PressableScale>
          ) : null}
        </View>
      </View>
    </View>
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
    backgroundColor: palettes.light.surface,
  },
  addTile: {
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quote: { borderLeftWidth: 3 },
});
