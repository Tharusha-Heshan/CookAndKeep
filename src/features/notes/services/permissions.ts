import { Platform } from 'react-native';
import {
  check,
  openSettings,
  Permission,
  PERMISSIONS,
  request,
} from 'react-native-permissions';
import { PermissionOutcome, resolvePermission } from './permissionLogic';

export type PhotoSource = 'camera' | 'gallery';

/**
 * Which runtime permission a source needs on this device, or null if none.
 * Android 13+ opens the system Photo Picker, which needs no permission.
 */
function permissionFor(source: PhotoSource): Permission | null {
  if (source === 'camera') {
    return Platform.select({
      ios: PERMISSIONS.IOS.CAMERA,
      android: PERMISSIONS.ANDROID.CAMERA,
      default: null,
    });
  }
  if (Platform.OS === 'ios') {
    return PERMISSIONS.IOS.PHOTO_LIBRARY;
  }
  if (Platform.OS === 'android' && Number(Platform.Version) < 33) {
    return PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
  }
  return null;
}

export async function ensurePhotoPermission(
  source: PhotoSource,
): Promise<PermissionOutcome> {
  const permission = permissionFor(source);
  if (!permission) {
    return 'granted';
  }
  return resolvePermission(
    () => check(permission),
    () => request(permission),
  );
}

export const openAppSettings = () => openSettings();
