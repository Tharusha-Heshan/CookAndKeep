import type { SettingsState, ThemeMode } from './settingsSlice';

export const SETTINGS_KEY = 'cookandkeep:settings';

const MODES: ThemeMode[] = ['system', 'light', 'dark'];

export const serializeSettings = (s: SettingsState) => JSON.stringify(s);

/** Never throws; unknown or corrupt values fall back to following the system. */
export function parseSettings(raw: string | null | undefined): SettingsState {
  try {
    const data = raw ? (JSON.parse(raw) as { themeMode?: unknown }) : null;
    const mode = data?.themeMode;
    return {
      themeMode: MODES.includes(mode as ThemeMode)
        ? (mode as ThemeMode)
        : 'system',
    };
  } catch {
    return { themeMode: 'system' };
  }
}
