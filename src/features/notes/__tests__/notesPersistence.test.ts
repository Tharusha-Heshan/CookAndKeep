import { favouritesKey } from '@/features/favourites/persistence';
import { storage } from '@/services/storage';
import { loadNotes } from '../notesStorage';
import {
  extractLegacyNotes,
  notesKey,
  parseNotes,
  serializeNotes,
} from '../persistence';
import type { RecipeNote } from '../types';

jest.mock('@/services/storage', () => ({
  storage: {
    getItem: jest.fn(),
    setItem: jest.fn(async () => undefined),
    removeItem: jest.fn(async () => undefined),
  },
}));

const note: RecipeNote = {
  id: '52772',
  name: 'Chicken Curry',
  thumb: 'curry.jpg',
  text: 'Add lime',
  photos: ['a.jpg', 'b.jpg'],
  updatedAt: 5,
};

/** Favourites as an older version stored them, with the note on them. */
const legacyFavourites = JSON.stringify({
  version: 1,
  items: {
    '52772': {
      id: '52772',
      name: 'Chicken Curry',
      thumb: 'curry.jpg',
      addedAt: 1,
      note: 'Old note',
      photoFile: 'old.jpg',
    },
    '52900': { id: '52900', name: 'Apple Pie', thumb: 'pie.jpg', addedAt: 2 },
  },
});

describe('notes persistence', () => {
  it('round-trips through serialize → parse', () => {
    const items = { [note.id]: note };
    expect(parseNotes(serializeNotes(items))).toEqual(items);
  });

  it('returns nothing for missing or corrupt data and skips broken entries', () => {
    expect(parseNotes(null)).toEqual({});
    expect(parseNotes('{oops')).toEqual({});
    const raw = JSON.stringify({
      version: 1,
      items: {
        ok: note,
        tooMany: { ...note, id: 'x', photos: ['1', '2', '3', '4', '5', '6'] },
      },
    });
    expect(Object.keys(parseNotes(raw))).toEqual(['52772']);
  });

  it('pulls notes and photos off favourites saved by older versions', () => {
    expect(extractLegacyNotes(legacyFavourites)).toEqual({
      '52772': {
        id: '52772',
        name: 'Chicken Curry',
        thumb: 'curry.jpg',
        text: 'Old note',
        photos: ['old.jpg'],
        updatedAt: 1,
      },
    });
  });
});

describe('loadNotes', () => {
  const getItem = storage.getItem as jest.Mock;
  const setItem = storage.setItem as jest.Mock;
  beforeEach(() => jest.clearAllMocks());

  const stored = (values: Record<string, string | null>) =>
    getItem.mockImplementation(async (key: string) => values[key] ?? null);

  it('moves old notes once: saves them as notes, then strips favourites', async () => {
    stored({ [favouritesKey(7)]: legacyFavourites });

    const notes = await loadNotes(7);
    expect(notes['52772']).toMatchObject({ text: 'Old note' });

    expect(setItem.mock.calls.map(([key]) => key)).toEqual([
      notesKey(7),
      favouritesKey(7),
    ]);
    const rewritten = JSON.parse(setItem.mock.calls[1][1]);
    expect(rewritten.items['52772']).not.toHaveProperty('note');
    expect(rewritten.items['52772']).not.toHaveProperty('photoFile');
    expect(Object.keys(rewritten.items)).toEqual(['52772', '52900']);
  });

  it('keeps notes saved by this version over leftovers on favourites', async () => {
    stored({
      [notesKey(7)]: serializeNotes({ [note.id]: note }),
      [favouritesKey(7)]: legacyFavourites,
    });
    expect((await loadNotes(7))['52772'].text).toBe('Add lime');
  });

  it('writes nothing when there is nothing to move', async () => {
    stored({ [notesKey(7)]: serializeNotes({ [note.id]: note }) });
    expect(await loadNotes(7)).toEqual({ [note.id]: note });
    expect(setItem).not.toHaveBeenCalled();
  });
});
