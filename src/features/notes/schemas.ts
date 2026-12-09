import { z } from 'zod';

export const NOTE_MAX_LENGTH = 280;

export const noteSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, 'Write something first, or tap Cancel')
    .max(NOTE_MAX_LENGTH, `Notes can be up to ${NOTE_MAX_LENGTH} characters`),
});

export type NoteFormValues = z.infer<typeof noteSchema>;
