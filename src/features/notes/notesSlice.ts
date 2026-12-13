import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { signedOut } from '@/features/auth/authSlice';
import type { MealSummary } from '@/features/meals/types';
import { isEmptyNote, MAX_PHOTOS, RecipeNote } from './types';

export interface NotesState {
  /** Keyed by meal id. */
  items: Record<string, RecipeNote>;
}

const initialState: NotesState = { items: {} };

type Snapshot = Pick<RecipeNote, 'id' | 'name' | 'thumb' | 'category' | 'area'>;

const snapshotOf = (meal: MealSummary): Snapshot => ({
  id: meal.id,
  name: meal.name,
  thumb: meal.thumb,
  category: meal.category,
  area: meal.area,
});

/** Finds or creates the entry for a meal and stamps it as just changed. */
function touch(state: NotesState, meal: Snapshot, at: number): RecipeNote {
  const existing = state.items[meal.id];
  if (existing) {
    existing.updatedAt = at;
    return existing;
  }
  const created: RecipeNote = { ...meal, photos: [], updatedAt: at };
  state.items[meal.id] = created;
  return state.items[meal.id];
}

/** An entry with no text and no photos has nothing left to keep. */
function dropIfEmpty(state: NotesState, id: string) {
  const note = state.items[id];
  if (note && isEmptyNote(note)) {
    delete state.items[id];
  }
}

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    /** Replaces everything with what was loaded from storage. */
    notesLoaded(state, action: PayloadAction<Record<string, RecipeNote>>) {
      state.items = action.payload;
    },
    noteSaved: {
      reducer(
        state,
        action: PayloadAction<{ meal: Snapshot; text: string; at: number }>,
      ) {
        const { meal, text, at } = action.payload;
        const trimmed = text.trim();
        if (!trimmed) {
          return;
        }
        touch(state, meal, at).text = trimmed;
      },
      // The timestamp is created here, so the reducer itself stays pure.
      prepare({ meal, text }: { meal: MealSummary; text: string }) {
        return { payload: { meal: snapshotOf(meal), text, at: Date.now() } };
      },
    },
    noteTextDeleted(state, action: PayloadAction<string>) {
      const note = state.items[action.payload];
      if (note) {
        delete note.text;
        dropIfEmpty(state, action.payload);
      }
    },
    photoAdded: {
      reducer(
        state,
        action: PayloadAction<{
          meal: Snapshot;
          photoFile: string;
          at: number;
        }>,
      ) {
        const { meal, photoFile, at } = action.payload;
        const current = state.items[meal.id];
        // Over the limit: ignored here, and the listener deletes the file.
        if (current && current.photos.length >= MAX_PHOTOS) {
          return;
        }
        touch(state, meal, at).photos.push(photoFile);
      },
      prepare({ meal, photoFile }: { meal: MealSummary; photoFile: string }) {
        return {
          payload: { meal: snapshotOf(meal), photoFile, at: Date.now() },
        };
      },
    },
    photoRemoved(
      state,
      action: PayloadAction<{ id: string; photoFile: string }>,
    ) {
      const note = state.items[action.payload.id];
      if (note) {
        note.photos = note.photos.filter(p => p !== action.payload.photoFile);
        dropIfEmpty(state, action.payload.id);
      }
    },
  },
  extraReducers: builder => {
    // Notes belong to a user: clear them from memory on logout.
    builder.addCase(signedOut, () => initialState);
  },
});

export const {
  notesLoaded,
  noteSaved,
  noteTextDeleted,
  photoAdded,
  photoRemoved,
} = notesSlice.actions;
export default notesSlice.reducer;

/* ---------- Selectors ---------- */

type WithNotes = { notes: NotesState };

const selectItems = (s: WithNotes) => s.notes.items;

export const selectNoteById = (s: WithNotes, id: string) =>
  s.notes.items[id] as RecipeNote | undefined;

/** Most recently changed first. */
export const selectNotesList = createSelector([selectItems], items =>
  Object.values(items).sort((a, b) => b.updatedAt - a.updatedAt),
);

/** Counts for the profile: recipes with a written note, and all photos. */
export const selectNotesStats = createSelector([selectItems], items => {
  const list = Object.values(items);
  return {
    notes: list.filter(n => n.text).length,
    photos: list.reduce((sum, n) => sum + n.photos.length, 0),
  };
});
