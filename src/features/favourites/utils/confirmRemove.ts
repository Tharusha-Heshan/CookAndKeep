import { Alert } from 'react-native';
import { Favourite, hasPersonalContent } from '../types';

/**
 * Removing a favourite also deletes the user's note and photo, so ask first
 * when there is something to lose. Plain favourites are removed straight away.
 */
export function confirmRemoveFavourite(
  favourite: Favourite | undefined,
  onConfirm: () => void,
) {
  if (!hasPersonalContent(favourite)) {
    onConfirm();
    return;
  }
  Alert.alert(
    'Remove from favourites?',
    'Your personal note and photo for this recipe will be deleted too.',
    [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: onConfirm },
    ],
  );
}
