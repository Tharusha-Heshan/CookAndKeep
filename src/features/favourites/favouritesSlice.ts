import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { signedOut } from '@/features/auth/authSlice';
import type { MealSummary } from '@/features/meals/types';
import type { Favourite } from './types';

export interface FavouritesState {
  /** Keyed by meal id for O(1) "is this a favourite?" checks. */
  items: Record<string, Favourite>;
}

const initialState: FavouritesState = { items: {} };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    /** Replaces everything with the list loaded from storage. */
    favouritesLoaded(state, action: PayloadAction<Record<string, Favourite>>) {
      state.items = action.payload;
    },
    favouriteAdded: {
      reducer(state, action: PayloadAction<Favourite>) {
        // Keep the existing entry if it's already saved.
        state.items[action.payload.id] ??= action.payload;
      },
      // The timestamp is created here, so the reducer itself stays pure.
      prepare(meal: MealSummary) {
        return {
          payload: {
            id: meal.id,
            name: meal.name,
            thumb: meal.thumb,
            category: meal.category,
            area: meal.area,
            addedAt: Date.now(),
          } satisfies Favourite,
        };
      },
    },
    favouriteRemoved(state, action: PayloadAction<string>) {
      delete state.items[action.payload];
    },

    /* ---- Personal note & photo (only for saved favourites) ---- */
    noteSaved(state, action: PayloadAction<{ id: string; note: string }>) {
      const favourite = state.items[action.payload.id];
      if (favourite) {
        favourite.note = action.payload.note.trim();
      }
    },
    noteDeleted(state, action: PayloadAction<string>) {
      const favourite = state.items[action.payload];
      if (favourite) {
        delete favourite.note;
      }
    },
    photoSet(state, action: PayloadAction<{ id: string; photoFile: string }>) {
      const favourite = state.items[action.payload.id];
      if (favourite) {
        favourite.photoFile = action.payload.photoFile;
      }
    },
    photoDeleted(state, action: PayloadAction<string>) {
      const favourite = state.items[action.payload];
      if (favourite) {
        delete favourite.photoFile;
      }
    },
  },
  extraReducers: builder => {
    // Favourites belong to a user: clear them from memory on logout.
    builder.addCase(signedOut, () => initialState);
  },
});

export const {
  favouritesLoaded,
  favouriteAdded,
  favouriteRemoved,
  noteSaved,
  noteDeleted,
  photoSet,
  photoDeleted,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;

/* ---------- Selectors ---------- */

type WithFavourites = { favourites: FavouritesState };

const selectItems = (s: WithFavourites) => s.favourites.items;

export const selectIsFavourite = (s: WithFavourites, id: string) =>
  id in s.favourites.items;

export const selectFavouriteById = (s: WithFavourites, id: string) =>
  s.favourites.items[id] as Favourite | undefined;

/** Newest first. Memoised so the list only re-renders when items change. */
export const selectFavouritesList = createSelector([selectItems], items =>
  Object.values(items).sort((a, b) => b.addedAt - a.addedAt),
);

export const selectFavouritesCount = (s: WithFavourites) =>
  Object.keys(s.favourites.items).length;
