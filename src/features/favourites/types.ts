/**
 * A saved recipe. We keep a small snapshot (name, image, category) so the
 * Favourites tab renders instantly and works offline, without refetching.
 */
export interface Favourite {
  id: string;
  name: string;
  thumb: string;
  category?: string;
  area?: string;
  addedAt: number;
}
