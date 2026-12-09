import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from './types';

/**
 * booting:   reading the saved session from the Keychain at app start
 * signedOut: show the auth flow
 * signedIn:  show the main tabs
 */
export type AuthStatus = 'booting' | 'signedOut' | 'signedIn';

export interface AuthState {
  status: AuthStatus;
  token: string | null;
  user: AuthUser | null;
}

const initialState: AuthState = {
  status: 'booting',
  token: null,
  user: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionStarted(
      state,
      action: PayloadAction<{ token: string; user: AuthUser }>,
    ) {
      state.status = 'signedIn';
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    tokenRefreshed(state, action: PayloadAction<string>) {
      state.token = action.payload;
    },
    userUpdated(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
    },
    signedOut(state) {
      state.status = 'signedOut';
      state.token = null;
      state.user = null;
    },
  },
});

export const { sessionStarted, tokenRefreshed, userUpdated, signedOut } =
  authSlice.actions;
export default authSlice.reducer;

type WithAuth = { auth: AuthState };
export const selectAuthStatus = (s: WithAuth) => s.auth.status;
export const selectToken = (s: WithAuth) => s.auth.token;
export const selectUser = (s: WithAuth) => s.auth.user;
