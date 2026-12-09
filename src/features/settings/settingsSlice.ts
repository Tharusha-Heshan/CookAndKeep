import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/** 'system' follows the phone's setting; 'light'/'dark' are the user's choice. */
export type ThemeMode = 'system' | 'light' | 'dark';

export interface SettingsState {
  themeMode: ThemeMode;
}

const initialState: SettingsState = { themeMode: 'system' };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    settingsLoaded(_state, action: PayloadAction<SettingsState>) {
      return action.payload;
    },
    themeModeChanged(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
  },
});

export const { settingsLoaded, themeModeChanged } = settingsSlice.actions;
export default settingsSlice.reducer;

export const selectThemeMode = (s: { settings: SettingsState }) =>
  s.settings.themeMode;

/** Decides the actual scheme from the saved mode and the device setting. */
export const resolveScheme = (
  mode: ThemeMode,
  deviceScheme: string | null | undefined,
): 'light' | 'dark' =>
  mode === 'system' ? (deviceScheme === 'dark' ? 'dark' : 'light') : mode;
