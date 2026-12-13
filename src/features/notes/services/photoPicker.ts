import {
  CameraOptions,
  ImageLibraryOptions,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import { ensurePhotoPermission, PhotoSource } from './permissions';

export type PickResult =
  | { status: 'picked'; uris: string[] }
  | { status: 'cancelled' }
  | { status: 'denied' }
  | { status: 'blocked' }
  | { status: 'unavailable' }
  | { status: 'error'; message: string };

const OPTIONS: CameraOptions & ImageLibraryOptions = {
  mediaType: 'photo',
  quality: 0.7,
  maxWidth: 1600,
  maxHeight: 1600,
  saveToPhotos: false,
};

/**
 * Asks for permission if needed, then opens the camera (one photo) or the
 * gallery (up to `limit` photos at once).
 */
export async function pickPhotos(
  source: PhotoSource,
  limit: number,
): Promise<PickResult> {
  const permission = await ensurePhotoPermission(source);
  if (permission !== 'granted') {
    return { status: permission };
  }

  const response =
    source === 'camera'
      ? await launchCamera(OPTIONS)
      : await launchImageLibrary({
          ...OPTIONS,
          selectionLimit: Math.max(1, limit),
        });

  if (response.didCancel) {
    return { status: 'cancelled' };
  }
  if (response.errorCode === 'camera_unavailable') {
    return { status: 'unavailable' };
  }
  if (response.errorCode === 'permission') {
    return { status: 'blocked' };
  }
  if (response.errorCode) {
    return {
      status: 'error',
      message: response.errorMessage ?? 'The photo could not be loaded.',
    };
  }
  const uris = (response.assets ?? [])
    .map(a => a.uri)
    .filter((u): u is string => Boolean(u))
    .slice(0, Math.max(1, limit));
  return uris.length > 0
    ? { status: 'picked', uris }
    : { status: 'error', message: 'No photo was returned.' };
}
