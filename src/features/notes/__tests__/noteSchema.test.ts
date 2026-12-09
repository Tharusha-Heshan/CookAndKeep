import { NOTE_MAX_LENGTH, noteSchema } from '../schemas';

describe('noteSchema', () => {
  it('accepts and trims a normal note', () => {
    const r = noteSchema.safeParse({ note: '  Less chilli next time ' });
    expect(r.success).toBe(true);
    expect(r.data?.note).toBe('Less chilli next time');
  });

  it('rejects an empty or whitespace-only note', () => {
    const r = noteSchema.safeParse({ note: '   ' });
    expect(r.error?.issues[0].message).toBe(
      'Write something first, or tap Cancel',
    );
  });

  it(`limits notes to ${NOTE_MAX_LENGTH} characters`, () => {
    expect(
      noteSchema.safeParse({ note: 'a'.repeat(NOTE_MAX_LENGTH) }).success,
    ).toBe(true);
    const r = noteSchema.safeParse({ note: 'a'.repeat(NOTE_MAX_LENGTH + 1) });
    expect(r.error?.issues[0].message).toBe(
      `Notes can be up to ${NOTE_MAX_LENGTH} characters`,
    );
  });
});
