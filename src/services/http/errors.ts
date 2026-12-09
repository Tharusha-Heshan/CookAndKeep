import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export const isFetchBaseQueryError = (
  error: unknown,
): error is FetchBaseQueryError =>
  typeof error === 'object' && error !== null && 'status' in error;

/** HTTP status of an RTK Query error, or undefined for network/parse errors. */
export const getErrorStatus = (error: unknown): number | undefined =>
  isFetchBaseQueryError(error) && typeof error.status === 'number'
    ? error.status
    : undefined;

/**
 * Turns any RTK Query / thunk error into a short message a user can read.
 * DummyJSON returns `{ message: "..." }` bodies for 4xx errors.
 */
export function getErrorMessage(
  error: FetchBaseQueryError | SerializedError | unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (isFetchBaseQueryError(error)) {
    if (error.status === 'FETCH_ERROR') {
      return 'No internet connection. Check your network and try again.';
    }
    if (error.status === 'TIMEOUT_ERROR') {
      return 'The server took too long to respond. Please try again.';
    }
    const data = error.data as { message?: unknown } | undefined;
    if (data && typeof data.message === 'string' && data.message.length > 0) {
      return data.message;
    }
    if (typeof error.status === 'number' && error.status >= 500) {
      return 'The server is having trouble right now. Please try again later.';
    }
    return fallback;
  }
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as SerializedError).message === 'string'
  ) {
    return (error as SerializedError).message as string;
  }
  return fallback;
}
