import { storage } from '@/services/storage';
import {
  favouritesKey,
  parseFavourites,
  serializeFavourites,
} from './persistence';
import type { Favourite } from './types';

export async function loadFavourites(
  userId: number,
): Promise<Record<string, Favourite>> {
  try {
    return parseFavourites(await storage.getItem(favouritesKey(userId)));
  } catch {
    return {};
  }
}

export async function saveFavourites(
  userId: number,
  items: Record<string, Favourite>,
): Promise<void> {
  await storage.setItem(favouritesKey(userId), serializeFavourites(items));
}
