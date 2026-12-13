import { createAppAsyncThunk } from '@/app/hooks';
import { favouritesLoaded } from '@/features/favourites/favouritesSlice';
import { loadFavourites } from '@/features/favourites/favouritesStorage';
import { notesLoaded } from '@/features/notes/notesSlice';
import { loadNotes } from '@/features/notes/notesStorage';
import { getErrorMessage, getErrorStatus } from '@/services/http/errors';
import {
  clearSession,
  loadSession,
  saveSession,
} from '@/services/secureStorage';
import { authApi } from './api/authApi';
import {
  sessionStarted,
  signedOut,
  tokenRefreshed,
  userUpdated,
} from './authSlice';
import type { LoginRequest, StoredSession } from './types';

/**
 * Puts a session into Redux. Anything that must be ready before the main
 * tabs appear (e.g. the user's favourites) is loaded here first.
 */
const beginSession = createAppAsyncThunk(
  'auth/beginSession',
  async (session: StoredSession, { dispatch }) => {
    // Load this user's favourites and notes before showing the tabs.
    // Notes first: it may move old notes off the stored favourites.
    const notes = await loadNotes(session.user.id);
    dispatch(notesLoaded(notes));
    dispatch(favouritesLoaded(await loadFavourites(session.user.id)));
    dispatch(
      sessionStarted({ token: session.accessToken, user: session.user }),
    );
  },
);

/** Login form → DummyJSON → Keychain → Redux. */
export const signIn = createAppAsyncThunk<
  void,
  LoginRequest,
  { rejectValue: string }
>('auth/signIn', async (credentials, { dispatch, rejectWithValue }) => {
  const result = await dispatch(
    authApi.endpoints.login.initiate(credentials, { track: false }),
  );
  if ('error' in result) {
    return rejectWithValue(
      getErrorMessage(result.error, 'Could not sign in. Please try again.'),
    );
  }
  const { accessToken, refreshToken, ...user } = result.data;
  const session: StoredSession = { accessToken, refreshToken, user };
  await saveSession(session);
  await dispatch(beginSession(session));
});

/** Logout clears the Keychain entry, the Redux session and cached API data. */
export const signOut = createAppAsyncThunk(
  'auth/signOut',
  async (_, { dispatch }) => {
    await clearSession();
    dispatch(signedOut());
    dispatch(authApi.util.resetApiState());
  },
);

/**
 * Checks the stored token against /auth/me. If it has expired, tries the
 * refresh token once; if that fails too, the user is signed out. Network
 * errors are ignored so the app still opens offline.
 */
const validateSession = createAppAsyncThunk(
  'auth/validateSession',
  async (session: StoredSession, { dispatch }) => {
    const fetchMe = () =>
      dispatch(
        authApi.endpoints.getMe.initiate(undefined, {
          forceRefetch: true,
          subscribe: false,
        }),
      );

    let me = await fetchMe();
    let current = session;
    const isAuthError = (e: unknown) => {
      const status = getErrorStatus(e);
      return status === 401 || status === 403;
    };

    if (me.error && isAuthError(me.error)) {
      const refreshed = await dispatch(
        authApi.endpoints.refresh.initiate(session.refreshToken, {
          track: false,
        }),
      );
      if ('error' in refreshed) {
        await dispatch(signOut());
        return;
      }
      current = { ...session, ...refreshed.data };
      dispatch(tokenRefreshed(current.accessToken));
      me = await fetchMe();
    }

    if (me.data) {
      dispatch(userUpdated(me.data));
      await saveSession({ ...current, user: me.data });
    } else if (me.error && isAuthError(me.error)) {
      await dispatch(signOut());
    }
  },
);

/** App start: read the Keychain and either resume the session or show login. */
export const restoreSession = createAppAsyncThunk(
  'auth/restoreSession',
  async (_, { dispatch }) => {
    const stored = await loadSession();
    if (!stored) {
      dispatch(signedOut());
      return;
    }
    // Open the app straight away with the saved profile, then validate in the background.
    await dispatch(beginSession(stored));
    dispatch(validateSession(stored));
  },
);
