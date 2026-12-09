import { loginSchema, registerSchema } from '../schemas';

/**
 * Returns the first error message per field, which is what react-hook-form
 * shows under the input, e.g. { username: 'Username is required' }.
 */
const errorsOf = (result: {
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => {
  const out: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) {
    const key = issue.path.join('.');
    out[key] ??= issue.message;
  }
  return out;
};

describe('loginSchema', () => {
  it('accepts valid credentials and trims the username', () => {
    const result = loginSchema.safeParse({
      username: '  emilys ',
      password: 'emilyspass',
    });
    expect(result.success).toBe(true);
    expect(result.data?.username).toBe('emilys');
  });

  it('requires both fields with clear messages', () => {
    const result = loginSchema.safeParse({ username: '', password: '' });
    expect(result.success).toBe(false);
    expect(errorsOf(result)).toMatchObject({
      username: 'Username is required',
      password: 'Password is required',
    });
  });

  it('rejects a short username and password', () => {
    const result = loginSchema.safeParse({ username: 'ab', password: '123' });
    expect(errorsOf(result)).toMatchObject({
      username: 'Username must be at least 3 characters',
      password: 'Password must be at least 6 characters',
    });
  });

  it('rejects usernames with spaces or symbols', () => {
    const result = loginSchema.safeParse({
      username: 'emily s!',
      password: 'secret123',
    });
    expect(errorsOf(result).username).toBe(
      'Use only letters, numbers, dots and underscores',
    );
  });
});

describe('registerSchema', () => {
  const valid = {
    firstName: 'Hiruni',
    lastName: "D'Silva",
    username: 'hiruni_cooks',
    email: 'hiruni@example.com',
    password: 'Recipes123',
    confirmPassword: 'Recipes123',
  };

  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const result = registerSchema.safeParse({
      ...valid,
      email: 'not-an-email',
    });
    expect(errorsOf(result).email).toBe('Enter a valid email address');
  });

  it('requires a letter and a number in the password', () => {
    const noNumber = registerSchema.safeParse({
      ...valid,
      password: 'onlyletters',
      confirmPassword: 'onlyletters',
    });
    expect(errorsOf(noNumber).password).toBe('Password must contain a number');
  });

  it('reports mismatched passwords on the confirm field', () => {
    const result = registerSchema.safeParse({
      ...valid,
      confirmPassword: 'Different123',
    });
    expect(errorsOf(result).confirmPassword).toBe('Passwords do not match');
  });

  it('rejects names with digits', () => {
    const result = registerSchema.safeParse({ ...valid, firstName: 'H1runi' });
    expect(errorsOf(result).firstName).toMatch(/can only contain letters/);
  });
});
