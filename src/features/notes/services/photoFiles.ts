import {
  copyFile,
  DocumentDirectoryPath,
  exists,
  mkdir,
  unlink,
} from '@dr.pogodin/react-native-fs';
import { buildPhotoFileName, toFilePath } from './photoPaths';

/**
 * Photos picked from the camera/gallery live in a temporary cache that the OS
 * may clear. We copy them into the app's documents folder so they survive
 * restarts, and store only the file name in Redux/AsyncStorage.
 */
const PHOTO_DIR = `${DocumentDirectoryPath}/note-photos`;

/** URI for <Image source={{ uri }} />, rebuilt from the stored file name. */
export const photoUri = (fileName: string) => `file://${PHOTO_DIR}/${fileName}`;

/** Copies a picked image into permanent storage and returns its file name. */
export async function persistPhoto(
  sourceUri: string,
  mealId: string,
): Promise<string> {
  if (!(await exists(PHOTO_DIR))) {
    await mkdir(PHOTO_DIR);
  }
  const fileName = buildPhotoFileName(mealId, sourceUri, Date.now());
  await copyFile(toFilePath(sourceUri), `${PHOTO_DIR}/${fileName}`);
  return fileName;
}

/** Deletes a stored photo. Missing files are ignored. */
export async function deletePhotoFile(fileName: string): Promise<void> {
  const path = `${PHOTO_DIR}/${fileName}`;
  try {
    if (await exists(path)) {
      await unlink(path);
    }
  } catch (e) {
    console.warn('Could not delete photo', e);
  }
}
