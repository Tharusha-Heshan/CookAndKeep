import {
  CameraOptions,
  ImageLibraryOptions,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import { ensurePhotoPermission, PhotoSource } from './permissions';

export type PickResult =
  | { status: 'picked'; uri: string }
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
  selectionLimit: 1,
  saveToPhotos: false,
};

/** Asks for permission if needed, then opens the camera or gallery. */
export async function pickPhoto(source: PhotoSource): Promise<PickResult> {
  const permission = await ensurePhotoPermission(source);
  if (permission !== 'granted') {
    return { status: permission };
  }

  const response =
    source === 'camera'
      ? await launchCamera(OPTIONS)
      : await launchImageLibrary(OPTIONS);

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
  const uri = response.assets?.[0]?.uri;
  return uri
    ? { status: 'picked', uri }
    : { status: 'error', message: 'No photo was returned.' };
}
