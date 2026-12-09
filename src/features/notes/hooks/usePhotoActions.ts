import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useAppDispatch } from '@/app/hooks';
import { photoDeleted, photoSet } from '@/features/favourites/favouritesSlice';
import { openAppSettings, PhotoSource } from '../services/permissions';
import { persistPhoto } from '../services/photoFiles';
import { pickPhoto } from '../services/photoPicker';

const LABEL: Record<PhotoSource, string> = {
  camera: 'Camera',
  gallery: 'Photo library',
};

/**
 * Attach / replace / remove the photo on a favourite. Every permission
 * outcome gets a clear message; nothing fails silently.
 */
export function usePhotoActions(mealId: string) {
  const dispatch = useAppDispatch();
  const [busy, setBusy] = useState(false);

  const pick = useCallback(
    async (source: PhotoSource): Promise<void> => {
      setBusy(true);
      try {
        const result = await pickPhoto(source);
        switch (result.status) {
          case 'picked': {
            const photoFile = await persistPhoto(result.uri, mealId);
            dispatch(photoSet({ id: mealId, photoFile }));
            break;
          }
          case 'denied':
            Alert.alert(
              `${LABEL[source]} access needed`,
              `Cook & Keep only uses your ${LABEL[
                source
              ].toLowerCase()} to attach a photo of your dish. You can allow it whenever you're ready.`,
              [
                { text: 'Not now', style: 'cancel' },
                { text: 'Try again', onPress: () => pick(source) },
              ],
            );
            break;
          case 'blocked':
            Alert.alert(
              `${LABEL[source]} access is turned off`,
              `To attach a photo, allow ${LABEL[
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
              'This device has no camera we can use. Try choosing a photo from your gallery instead.',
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
    [dispatch, mealId],
  );

  const remove = useCallback(() => {
    Alert.alert('Remove photo?', 'This deletes your photo for this recipe.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => dispatch(photoDeleted(mealId)),
      },
    ]);
  }, [dispatch, mealId]);

  return { busy, pick, remove };
}
