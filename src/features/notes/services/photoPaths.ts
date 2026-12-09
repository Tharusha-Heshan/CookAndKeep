/** Pure helpers for photo file names/paths (unit tested). */

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'heic', 'webp'];

/** Picks a safe extension from the picked image's URI (defaults to jpg). */
export function extensionOf(uri: string): string {
  const match = /\.([a-z0-9]+)(?:\?.*)?$/i.exec(uri);
  const ext = match?.[1]?.toLowerCase();
  return ext && ALLOWED_EXTENSIONS.includes(ext) ? ext : 'jpg';
}

/**
 * Unique per upload (timestamp), so a replaced photo never shows a cached
 * old image, and safe for the file system (only [a-zA-Z0-9-_]).
 */
export function buildPhotoFileName(
  mealId: string,
  sourceUri: string,
  timestamp: number,
): string {
  const safeId = mealId.replace(/[^a-zA-Z0-9_-]/g, '');
  return `meal-${safeId}-${timestamp}.${extensionOf(sourceUri)}`;
}

/** "file:///data/x%20y.jpg" → "/data/x y.jpg" (what the fs library expects). */
export function toFilePath(uri: string): string {
  return decodeURIComponent(uri.replace(/^file:\/\//, ''));
}
