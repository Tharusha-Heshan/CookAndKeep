/**
 * Pure permission flow, independent of the native library so it can be
 * unit tested with fake check/request functions.
 *
 * Statuses mirror react-native-permissions' RESULTS values.
 */
export type PermissionStatus =
  | 'unavailable'
  | 'denied'
  | 'limited'
  | 'granted'
  | 'blocked';

/**
 * granted     – go ahead
 * denied      – the user said no this time; we may ask again later
 * blocked     – the user said "don't ask again" (or iOS denied once): only Settings can fix it
 * unavailable – the device doesn't have this feature (e.g. no camera)
 */
export type PermissionOutcome =
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'unavailable';

export const toOutcome = (status: PermissionStatus): PermissionOutcome =>
  status === 'limited' ? 'granted' : status;

/** Checks first, and only shows the system prompt if it's still askable. */
export async function resolvePermission(
  check: () => Promise<PermissionStatus>,
  request: () => Promise<PermissionStatus>,
): Promise<PermissionOutcome> {
  const current = await check();
  if (current !== 'denied') {
    return toOutcome(current);
  }
  return toOutcome(await request());
}
