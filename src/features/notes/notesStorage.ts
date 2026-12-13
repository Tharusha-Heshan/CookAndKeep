import { saveFavourites } from '@/features/favourites/favouritesStorage';
import {
  favouritesKey,
  parseFavourites,
} from '@/features/favourites/persistence';
import { storage } from '@/services/storage';
import {
  extractLegacyNotes,
  notesKey,
  parseNotes,
  serializeNotes,
} from './persistence';
import type { RecipeNote } from './types';

export async function saveNotes(
  userId: number,
  items: Record<string, RecipeNote>,
): Promise<void> {
  await storage.setItem(notesKey(userId), serializeNotes(items));
}

/**
 * Loads the user's notes. The first time after updating, notes and photos
 * that older versions kept on favourites are moved here: notes are written
 * first, then favourites are rewritten without them, so nothing is lost if
 * the app stops halfway and the move only happens once.
 */
export async function loadNotes(
  userId: number,
): Promise<Record<string, RecipeNote>> {
  try {
    const [rawNotes, rawFavourites] = await Promise.all([
      storage.getItem(notesKey(userId)),
      storage.getItem(favouritesKey(userId)),
    ]);
    const notes = parseNotes(rawNotes);
    const legacy = extractLegacyNotes(rawFavourites);
    if (Object.keys(legacy).length === 0) {
      return notes;
    }
    // Notes saved by this version win over anything left on favourites.
    const merged = { ...legacy, ...notes };
    await saveNotes(userId, merged);
    // parseFavourites drops the old note/photo fields.
    await saveFavourites(userId, parseFavourites(rawFavourites));
    return merged;
  } catch {
    return {};
  }
}
