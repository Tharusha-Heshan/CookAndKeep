import { storage } from '@/services/storage';
import { parseSettings, serializeSettings, SETTINGS_KEY } from './persistence';
import type { SettingsState } from './settingsSlice';

export async function loadSettings(): Promise<SettingsState> {
  try {
    return parseSettings(await storage.getItem(SETTINGS_KEY));
  } catch {
    return parseSettings(null);
  }
}

export const saveSettings = (settings: SettingsState) =>
  storage.setItem(SETTINGS_KEY, serializeSettings(settings));
