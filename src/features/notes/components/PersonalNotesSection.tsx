import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppText, Button, Icon } from '@/components/ui';
import {
  favouriteAdded,
  noteDeleted,
  noteSaved,
  selectFavouriteById,
} from '@/features/favourites/favouritesSlice';
import type { MealSummary } from '@/features/meals/types';
import { useTheme } from '@/theme';
import { usePhotoActions } from '../hooks/usePhotoActions';
import { photoUri } from '../services/photoFiles';
import { NoteEditor } from './NoteEditor';

interface Props {
  meal: MealSummary;
}

/**
 * Twist feature: the user's own note and photo for a favourite recipe.
 * Shown on the Details screen; saved with the favourite so it persists.
 */
export function PersonalNotesSection({ meal }: Props) {
  const dispatch = useAppDispatch();
  const favourite = useAppSelector(s => selectFavouriteById(s, meal.id));
  const { colors, spacing, radius } = useTheme();
  const [editing, setEditing] = useState(false);
  const photo = usePhotoActions(meal.id);

  const card = {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderColor: colors.border,
  };

  // Notes and photos belong to favourites, so invite the user to save first.
  if (!favourite) {
    return (
      <View style={[styles.card, card]} testID="notes-locked">
        <View style={[styles.row, { gap: spacing.sm }]}>
          <Icon name="edit-3" color="primary" />
          <AppText variant="subtitle">My note & photo</AppText>
        </View>
        <AppText color="textMuted">
          Save this recipe to add your own note and a photo of how yours turned
          out.
        </AppText>
        <Button
          title="Save to favourites"
          icon="heart"
          onPress={() => dispatch(favouriteAdded(meal))}
        />
      </View>
    );
  }

  const choosePhotoSource = () =>
    Alert.alert('Change photo', 'Where should the new photo come from?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Gallery', onPress: () => photo.pick('gallery') },
      { text: 'Camera', onPress: () => photo.pick('camera') },
    ]);

  const confirmDeleteNote = () =>
    Alert.alert('Delete note?', 'Your note for this recipe will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => dispatch(noteDeleted(meal.id)),
      },
    ]);

  return (
    <View style={[styles.card, card]} testID="notes-section">
      <View style={[styles.row, { gap: spacing.sm }]}>
        <Icon name="edit-3" color="primary" />
        <AppText variant="subtitle" accessibilityRole="header">
          My note & photo
        </AppText>
      </View>

      {/* ---------- Photo ---------- */}
      {favourite.photoFile ? (
        <View style={{ gap: spacing.sm }}>
          <Image
            testID="note-photo"
            key={favourite.photoFile}
            source={{ uri: photoUri(favourite.photoFile) }}
            style={[styles.photo, { borderRadius: radius.md }]}
            resizeMode="cover"
            accessibilityLabel={`Your photo of ${meal.name}`}
          />
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Button
              testID="photo-change"
              title="Change photo"
              icon="refresh-cw"
              variant="secondary"
              loading={photo.busy}
              onPress={choosePhotoSource}
              style={styles.flex}
            />
            <Button
              title="Remove"
              icon="trash-2"
              variant="ghost"
              disabled={photo.busy}
              onPress={photo.remove}
              style={styles.flex}
            />
          </View>
        </View>
      ) : (
        <View
          style={[
            styles.photoPlaceholder,
            {
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          {photo.busy ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Icon name="camera" size={28} color="textMuted" />
          )}
          <AppText color="textMuted" style={styles.center}>
            Add a photo of the dish you made
          </AppText>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Button
              testID="photo-camera"
              title="Take photo"
              icon="camera"
              variant="secondary"
              disabled={photo.busy}
              onPress={() => photo.pick('camera')}
              style={styles.flex}
            />
            <Button
              testID="photo-gallery"
              title="Gallery"
              icon="image"
              variant="secondary"
              disabled={photo.busy}
              onPress={() => photo.pick('gallery')}
              style={styles.flex}
            />
          </View>
        </View>
      )}

      {/* ---------- Note ---------- */}
      {editing ? (
        <NoteEditor
          initialNote={favourite.note}
          onCancel={() => setEditing(false)}
          onSave={note => {
            dispatch(noteSaved({ id: meal.id, note }));
            setEditing(false);
          }}
        />
      ) : favourite.note ? (
        <View style={{ gap: spacing.sm }}>
          <View
            style={[
              styles.quote,
              {
                borderLeftColor: colors.accent,
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.sm,
                padding: spacing.md,
              },
            ]}
          >
            <AppText testID="note-text">{favourite.note}</AppText>
          </View>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Button
              title="Edit note"
              icon="edit-2"
              variant="secondary"
              onPress={() => setEditing(true)}
              style={styles.flex}
            />
            <Button
              title="Delete"
              icon="trash-2"
              variant="ghost"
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
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  photo: { width: '100%', aspectRatio: 4 / 3 },
  photoPlaceholder: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  quote: { borderLeftWidth: 4 },
});
