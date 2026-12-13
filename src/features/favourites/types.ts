/**
 * A saved recipe. We keep a small snapshot (name, image, category) so the
 * Favourites tab renders instantly and works offline, without refetching.
 * The user's own notes and photos live separately (features/notes), so any
 * recipe can have them, favourite or not.
 */
export interface Favourite {
  id: string;
  name: string;
  thumb: string;
  category?: string;
  area?: string;
  addedAt: number;
}
