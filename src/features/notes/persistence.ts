import { z } from 'zod';
import { MAX_PHOTOS, RecipeNote } from './types';

/**
 * Pure (de)serialisation of notes, kept apart from storage I/O so it is easy
 * to unit test. Also reads notes that older versions kept on favourites.
 */

export const NOTES_VERSION = 1;

/** Each user has their own notes on the device. */
export const notesKey = (userId: number) => `cookandkeep:notes:${userId}`;

const noteSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  thumb: z.string(),
  category: z.string().optional(),
  area: z.string().optional(),
  text: z.string().optional(),
  photos: z.array(z.string()).max(MAX_PHOTOS),
  updatedAt: z.number(),
});

export function serializeNotes(items: Record<string, RecipeNote>): string {
  return JSON.stringify({ version: NOTES_VERSION, items });
}

/** Reads `{ version, items }` and returns the items object, or null. */
function readEnvelope(raw: string | null | undefined, version: number) {
  if (!raw) {
    return null;
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (
    typeof data !== 'object' ||
    data === null ||
    (data as { version?: unknown }).version !== version
  ) {
    return null;
  }
  const items = (data as { items?: unknown }).items;
  return typeof items === 'object' && items !== null
    ? (items as Record<string, unknown>)
    : null;
}

/**
 * Reads what serializeNotes wrote. Never throws: corrupt data gives an empty
 * list, and individual broken entries are skipped instead of losing all.
 */
export function parseNotes(
  raw: string | null | undefined,
): Record<string, RecipeNote> {
  const result: Record<string, RecipeNote> = {};
  for (const value of Object.values(readEnvelope(raw, NOTES_VERSION) ?? {})) {
    const parsed = noteSchema.safeParse(value);
    if (parsed.success) {
      result[parsed.data.id] = parsed.data;
    }
  }
  return result;
}

/** Shape of a favourite saved by versions that kept the note on it. */
const legacyFavouriteSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  thumb: z.string(),
  category: z.string().optional(),
  area: z.string().optional(),
  addedAt: z.number(),
  note: z.string().optional(),
  photoFile: z.string().optional(),
});

/**
 * Older versions stored one note and one photo on each favourite. This pulls
 * them out of the raw favourites data (version 1) as notes.
 */
export function extractLegacyNotes(
  rawFavourites: string | null | undefined,
): Record<string, RecipeNote> {
  const result: Record<string, RecipeNote> = {};
  for (const value of Object.values(readEnvelope(rawFavourites, 1) ?? {})) {
    const parsed = legacyFavouriteSchema.safeParse(value);
    if (!parsed.success) {
      continue;
    }
    const { note, photoFile, addedAt, ...meal } = parsed.data;
    const text = note?.trim();
    if (text || photoFile) {
      result[meal.id] = {
        ...meal,
        ...(text ? { text } : {}),
        photos: photoFile ? [photoFile] : [],
        updatedAt: addedAt,
      };
    }
  }
  return result;
}
