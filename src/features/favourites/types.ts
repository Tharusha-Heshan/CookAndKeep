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
  /** Personal note (twist feature). */
  note?: string;
  /**
   * File name of the user's photo inside the app's documents folder.
   * Only the name is stored, not the full path, because on iOS the app's
   * container path changes between installs/updates.
   */
  photoFile?: string;
}

/** True if the user has attached anything personal to this favourite. */
export const hasPersonalContent = (f: Favourite | undefined) =>
  Boolean(f?.note || f?.photoFile);
