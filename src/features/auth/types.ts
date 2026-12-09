/** The user profile we keep in the app (a subset of DummyJSON's user). */
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

/** Response of DummyJSON POST /auth/login. */
export interface LoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

/** What we keep in the Keychain/Keystore. */
export interface StoredSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}
