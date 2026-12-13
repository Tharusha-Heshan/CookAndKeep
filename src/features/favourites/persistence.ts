import { z } from 'zod';
import type { Favourite } from './types';

/**
 * Pure (de)serialisation of favourites. Kept separate from the storage I/O
 * so it is easy to unit test.
 */

export const FAVOURITES_VERSION = 1;

/** Each user has their own favourites list on the device. */
export const favouritesKey = (userId: number) =>
  `cookandkeep:favourites:${userId}`;

const favouriteSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  thumb: z.string(),
  category: z.string().optional(),
  area: z.string().optional(),
  addedAt: z.number(),
});
// Older versions also stored note/photoFile here. Zod drops unknown keys, so
// they never reach the app; notes/persistence moves them to notes instead.

export function serializeFavourites(items: Record<string, Favourite>): string {
  return JSON.stringify({ version: FAVOURITES_VERSION, items });
}

/**
 * Reads what serializeFavourites wrote. Never throws: corrupt data gives an
 * empty list, and individual broken entries are skipped instead of losing all.
 */
export function parseFavourites(
  raw: string | null | undefined,
): Record<string, Favourite> {
  if (!raw) {
    return {};
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return {};
  }
  if (
    typeof data !== 'object' ||
    data === null ||
    (data as { version?: unknown }).version !== FAVOURITES_VERSION
  ) {
    return {};
  }
  const items = (data as { items?: unknown }).items;
  if (typeof items !== 'object' || items === null) {
    return {};
  }

  const result: Record<string, Favourite> = {};
  for (const value of Object.values(items)) {
    const parsed = favouriteSchema.safeParse(value);
    if (parsed.success) {
      result[parsed.data.id] = parsed.data;
    }
  }
  return result;
}
