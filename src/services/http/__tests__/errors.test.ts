import { getErrorMessage, getErrorStatus } from '../errors';

describe('getErrorMessage', () => {
  it('explains network failures', () => {
    expect(getErrorMessage({ status: 'FETCH_ERROR', error: 'x' })).toMatch(
      /No internet connection/,
    );
  });

  it('uses the server message when DummyJSON sends one', () => {
    expect(
      getErrorMessage({
        status: 400,
        data: { message: 'Invalid credentials' },
      }),
    ).toBe('Invalid credentials');
  });

  it('gives a friendly message for server errors without a body', () => {
    expect(getErrorMessage({ status: 503, data: undefined })).toMatch(
      /server is having trouble/,
    );
  });

  it('falls back for unknown errors', () => {
    expect(getErrorMessage(undefined, 'Fallback')).toBe('Fallback');
    expect(getErrorMessage({ message: 'Thunk failed' })).toBe('Thunk failed');
  });
});

describe('getErrorStatus', () => {
  it('returns numeric HTTP statuses only', () => {
    expect(getErrorStatus({ status: 401, data: {} })).toBe(401);
    expect(
      getErrorStatus({ status: 'FETCH_ERROR', error: 'x' }),
    ).toBeUndefined();
    expect(getErrorStatus(new Error('boom'))).toBeUndefined();
  });
});
