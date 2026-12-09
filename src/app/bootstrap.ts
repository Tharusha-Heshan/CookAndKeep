import { restoreSession } from '@/features/auth/authThunks';
import { settingsLoaded } from '@/features/settings/settingsSlice';
import { loadSettings } from '@/features/settings/settingsStorage';
import { createAppAsyncThunk } from './hooks';

/**
 * Runs once at launch while the splash is shown: load the saved theme first
 * (so there's no light/dark flash), then resume the session from the Keychain.
 */
export const bootstrapApp = createAppAsyncThunk(
  'app/bootstrap',
  async (_, { dispatch }) => {
    dispatch(settingsLoaded(await loadSettings()));
    await dispatch(restoreSession());
  },
);
