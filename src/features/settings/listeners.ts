import type { AppStartListening } from '@/app/listenerMiddleware';
import { themeModeChanged } from './settingsSlice';
import { saveSettings } from './settingsStorage';

/** Remembers the theme choice so it survives app restarts. */
export function registerSettingsListeners(startListening: AppStartListening) {
  startListening({
    actionCreator: themeModeChanged,
    effect: async (_action, api) => {
      try {
        await saveSettings(api.getState().settings);
      } catch (e) {
        console.warn('Could not save settings', e);
      }
    },
  });
}
