import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { authApi } from '@/features/auth/api/authApi';
import authReducer from '@/features/auth/authSlice';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import { registerFavouritesListeners } from '@/features/favourites/listeners';
import { mealsApi } from '@/features/meals/api/mealsApi';
import { registerNotesListeners } from '@/features/notes/listeners';
import notesReducer from '@/features/notes/notesSlice';
import { registerSettingsListeners } from '@/features/settings/listeners';
import settingsReducer from '@/features/settings/settingsSlice';
import { listenerMiddleware, startAppListening } from './listenerMiddleware';

export const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  notes: notesReducer,
  settings: settingsReducer,
  [authApi.reducerPath]: authApi.reducer,
  [mealsApi.reducerPath]: mealsApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/** Factory so tests can build an isolated store with preloaded state. */
export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware()
        .prepend(listenerMiddleware.middleware)
        .concat(authApi.middleware, mealsApi.middleware),
  });
}

registerFavouritesListeners(startAppListening);
registerNotesListeners(startAppListening);
registerSettingsListeners(startAppListening);

export const store = setupStore();

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
