import { isAnyOf, PayloadAction } from '@reduxjs/toolkit';
import type { AppStartListening } from '@/app/listenerMiddleware';
import {
  favouriteRemoved,
  photoDeleted,
  photoSet,
} from '@/features/favourites/favouritesSlice';
import { deletePhotoFile } from './services/photoFiles';

/**
 * Keeps the photo folder tidy: whenever a photo stops being referenced
 * (replaced, removed, or its favourite was removed) the file is deleted.
 * Doing this in a listener keeps reducers pure and covers every screen.
 */
export function registerNotesListeners(startListening: AppStartListening) {
  startListening({
    matcher: isAnyOf(favouriteRemoved, photoSet, photoDeleted),
    effect: async (action, api) => {
      // favouriteRemoved / photoDeleted carry the meal id as their payload.
      const id = photoSet.match(action)
        ? action.payload.id
        : (action as PayloadAction<string>).payload;
      const before = api.getOriginalState().favourites.items[id];
      const after = api.getState().favourites.items[id];

      const oldFile = before?.photoFile;
      if (oldFile && oldFile !== after?.photoFile) {
        await deletePhotoFile(oldFile);
      }
      // The favourite was removed while the photo was being copied.
      if (photoSet.match(action) && !after) {
        await deletePhotoFile(action.payload.photoFile);
      }
    },
  });
}
