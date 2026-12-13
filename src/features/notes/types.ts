/** A recipe can carry at most this many of the user's own photos. */
export const MAX_PHOTOS = 5;

/**
 * The user's own note and photos for a recipe. Independent of favourites:
 * any recipe can have one. A small snapshot of the meal is kept so the
 * cookbook's Notes list renders offline without refetching.
 */
export interface RecipeNote {
  /** Meal id. */
  id: string;
  name: string;
  thumb: string;
  category?: string;
  area?: string;
  text?: string;
  /**
   * File names inside the app's documents folder, oldest first. Only the
   * name is stored, not the full path, because on iOS the app's container
   * path changes between installs/updates.
   */
  photos: string[];
  updatedAt: number;
}

export const isEmptyNote = (n: RecipeNote) => !n.text && n.photos.length === 0;
