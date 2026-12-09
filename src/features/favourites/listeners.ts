import { isAnyOf } from '@reduxjs/toolkit';
import type { AppStartListening } from '@/app/listenerMiddleware';
import {
  favouriteAdded,
  favouriteRemoved,
  noteDeleted,
  noteSaved,
  photoDeleted,
  photoSet,
} from './favouritesSlice';
import { saveFavourites } from './favouritesStorage';

/** Actions that change favourites because of something the user did. */
export const favouritesChanged = isAnyOf(
  favouriteAdded,
  favouriteRemoved,
  noteSaved,
  noteDeleted,
  photoSet,
  photoDeleted,
);

/**
 * Saves favourites to AsyncStorage whenever the user changes them.
 * (Loading from storage isn't matched, so hydration never re-writes data.)
 */
export function registerFavouritesListeners(startListening: AppStartListening) {
  startListening({
    matcher: favouritesChanged,
    effect: async (_action, api) => {
      const { auth, favourites } = api.getState();
      if (!auth.user) {
        return;
      }
      try {
        await saveFavourites(auth.user.id, favourites.items);
      } catch (e) {
        console.warn('Could not save favourites', e);
      }
    },
  });
}
