import { isAnyOf } from '@reduxjs/toolkit';
import type { AppStartListening } from '@/app/listenerMiddleware';
import {
  noteSaved,
  noteTextDeleted,
  photoAdded,
  photoRemoved,
} from './notesSlice';
import { saveNotes } from './notesStorage';
import { deletePhotoFile } from './services/photoFiles';

/** Actions that change notes because of something the user did. */
export const notesChanged = isAnyOf(
  noteSaved,
  noteTextDeleted,
  photoAdded,
  photoRemoved,
);

export function registerNotesListeners(startListening: AppStartListening) {
  /**
   * Saves notes to AsyncStorage whenever the user changes them.
   * (Loading from storage isn't matched, so hydration never re-writes data.)
   */
  startListening({
    matcher: notesChanged,
    effect: async (_action, api) => {
      const { auth, notes } = api.getState();
      if (!auth.user) {
        return;
      }
      try {
        await saveNotes(auth.user.id, notes.items);
      } catch (e) {
        console.warn('Could not save notes', e);
      }
    },
  });

  /**
   * Keeps the photo folder tidy: a removed photo's file is deleted, and so
   * is a copied file the reducer refused (already at the photo limit).
   * Doing this in a listener keeps reducers pure and covers every screen.
   */
  startListening({
    matcher: isAnyOf(photoAdded, photoRemoved),
    effect: async (action, api) => {
      if (photoRemoved.match(action)) {
        await deletePhotoFile(action.payload.photoFile);
        return;
      }
      if (photoAdded.match(action)) {
        const { meal, photoFile } = action.payload;
        const kept = api.getState().notes.items[meal.id]?.photos ?? [];
        if (!kept.includes(photoFile)) {
          await deletePhotoFile(photoFile);
        }
      }
    },
  });
}
