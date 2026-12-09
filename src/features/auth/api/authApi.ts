import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
} from '../types';

export const DUMMYJSON_URL = 'https://dummyjson.com';

/** Token lifetime requested from DummyJSON (it is refreshed when it expires). */
const TOKEN_MINUTES = 60;

type WithToken = { auth: { token: string | null } };

/** Keeps only the fields we use, so the store doesn't hold the whole DummyJSON user. */
const toAuthUser = (u: AuthUser): AuthUser => ({
  id: u.id,
  username: u.username,
  email: u.email,
  firstName: u.firstName,
  lastName: u.lastName,
  image: u.image,
});

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: DUMMYJSON_URL,
    timeout: 15000,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as WithToken).auth.token;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: builder => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: body => ({
        url: '/auth/login',
        method: 'POST',
        body: { ...body, expiresInMins: TOKEN_MINUTES },
      }),
      transformResponse: (r: LoginResponse) => ({
        ...toAuthUser(r),
        accessToken: r.accessToken,
        refreshToken: r.refreshToken,
      }),
    }),
    getMe: builder.query<AuthUser, void>({
      query: () => '/auth/me',
      transformResponse: toAuthUser,
    }),
    refresh: builder.mutation<
      { accessToken: string; refreshToken: string },
      string
    >({
      query: refreshToken => ({
        url: '/auth/refresh',
        method: 'POST',
        body: { refreshToken, expiresInMins: TOKEN_MINUTES },
      }),
    }),
    /** DummyJSON simulates this: it returns the new user but doesn't save it. */
    register: builder.mutation<AuthUser, RegisterRequest>({
      query: body => ({ url: '/users/add', method: 'POST', body }),
      transformResponse: toAuthUser,
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
