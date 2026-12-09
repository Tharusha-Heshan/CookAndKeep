import * as Keychain from 'react-native-keychain';
import type { StoredSession } from '@/features/auth/types';

/**
 * Session storage backed by the iOS Keychain / Android Keystore.
 * The auth tokens are NEVER written to AsyncStorage.
 */
const SERVICE = 'com.cookandkeep.session';
const ACCOUNT = 'session';

export async function saveSession(session: StoredSession): Promise<void> {
  await Keychain.setGenericPassword(ACCOUNT, JSON.stringify(session), {
    service: SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function loadSession(): Promise<StoredSession | null> {
  try {
    const credentials = await Keychain.getGenericPassword({ service: SERVICE });
    if (!credentials) {
      return null;
    }
    const parsed = JSON.parse(credentials.password) as Partial<StoredSession>;
    if (
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.refreshToken !== 'string' ||
      !parsed.user
    ) {
      return null;
    }
    return parsed as StoredSession;
  } catch {
    // Corrupt entry or Keystore failure: treat as signed out.
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
