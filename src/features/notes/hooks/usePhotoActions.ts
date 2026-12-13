import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { MealSummary } from '@/features/meals/types';
import { photoAdded, photoRemoved, selectNoteById } from '../notesSlice';
import { openAppSettings, PhotoSource } from '../services/permissions';
import { persistPhoto } from '../services/photoFiles';
import { pickPhotos } from '../services/photoPicker';
import { MAX_PHOTOS } from '../types';

const LABEL: Record<PhotoSource, string> = {
  camera: 'Camera',
  gallery: 'Photo library',
};

/**
 * Add and remove the user's photos on a recipe (up to MAX_PHOTOS). Every
 * permission outcome gets a clear message; nothing fails silently.
 */
export function usePhotoActions(meal: MealSummary) {
  const dispatch = useAppDispatch();
  const count = useAppSelector(
    s => selectNoteById(s, meal.id)?.photos.length ?? 0,
  );
  const remaining = MAX_PHOTOS - count;
  const [busy, setBusy] = useState(false);

  const pick = useCallback(
    async (source: PhotoSource): Promise<void> => {
      if (remaining <= 0) {
        return;
      }
      setBusy(true);
      try {
        const result = await pickPhotos(source, remaining);
        switch (result.status) {
          case 'picked':
            // Copy one by one so each photo appears as soon as it's saved.
            for (const uri of result.uris) {
              const photoFile = await persistPhoto(uri, meal.id);
              dispatch(photoAdded({ meal, photoFile }));
            }
            break;
          case 'denied':
            Alert.alert(
              `${LABEL[source]} access needed`,
              `Cook & Keep only uses your ${LABEL[
                source
              ].toLowerCase()} to attach photos of your dish. You can allow it whenever you're ready.`,
              [
                { text: 'Not now', style: 'cancel' },
                { text: 'Try again', onPress: () => pick(source) },
              ],
            );
            break;
          case 'blocked':
            Alert.alert(
              `${LABEL[source]} access is turned off`,
              `To attach photos, allow ${LABEL[
                source
              ].toLowerCase()} access for Cook & Keep in Settings.`,
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: openAppSettings },
              ],
            );
            break;
          case 'unavailable':
            Alert.alert(
              'Camera not available',
              'This device has no camera we can use. Try choosing photos from your gallery instead.',
            );
            break;
          case 'error':
            Alert.alert('Could not attach photo', result.message);
            break;
          case 'cancelled':
            break;
        }
      } catch (e) {
        Alert.alert(
          'Could not save photo',
          e instanceof Error ? e.message : 'Please try again.',
        );
      } finally {
        setBusy(false);
      }
    },
    [dispatch, meal, remaining],
  );

  /** Lets the user choose camera or gallery, then picks. */
  const add = useCallback(() => {
    Alert.alert(
      'Add a photo',
      remaining === 1
        ? 'You can add 1 more photo'
        : `You can add up to ${remaining} more photos`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Gallery', onPress: () => pick('gallery') },
        { text: 'Camera', onPress: () => pick('camera') },
      ],
    );
  }, [pick, remaining]);

  const remove = useCallback(
    (photoFile: string) => {
      Alert.alert('Remove photo?', 'This deletes the photo from your note.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => dispatch(photoRemoved({ id: meal.id, photoFile })),
        },
      ]);
    },
    [dispatch, meal.id],
  );

  return { busy, count, remaining, add, remove };
}
