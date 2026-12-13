/**
 * Integration test: the real store + listener middleware, with the storage
 * and file-system layers mocked. Checks that user actions are persisted and
 * that replaced/removed photos are deleted from disk.
 */
import { sessionStarted, signedOut } from '@/features/auth/authSlice';
import {
  favouriteAdded,
  favouriteRemoved,
} from '@/features/favourites/favouritesSlice';
import {
  noteSaved,
  photoAdded,
  photoRemoved,
} from '@/features/notes/notesSlice';
import { notesKey, parseNotes } from '@/features/notes/persistence';
import {
  favouritesKey,
  parseFavourites,
} from '@/features/favourites/persistence';
import { themeModeChanged } from '@/features/settings/settingsSlice';
import { deletePhotoFile } from '@/features/notes/services/photoFiles';
import { storage } from '@/services/storage';
import { setupStore } from '../store';

jest.mock('@/services/storage', () => ({
  storage: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => undefined),
    removeItem: jest.fn(async () => undefined),
  },
}));
jest.mock('@/features/notes/services/photoFiles', () => ({
  deletePhotoFile: jest.fn(async () => undefined),
  photoUri: (f: string) => `file:///docs/${f}`,
}));

const setItem = storage.setItem as jest.Mock;
const user = {
  id: 7,
  username: 'emilys',
  email: 'e@x.com',
  firstName: 'Emily',
  lastName: 'Johnson',
};
const meal = { id: '52772', name: 'Curry', thumb: 'c.jpg' };

/** Lets async listener effects finish. */
const flush = () => new Promise<void>(resolve => setImmediate(resolve));

const lastSaved = (prefix: string) => {
  const calls = setItem.mock.calls.filter(([key]) =>
    String(key).startsWith(prefix),
  );
  return calls[calls.length - 1] as [string, string];
};
const lastSavedFavourites = () => {
  const [key, value] = lastSaved('cookandkeep:favourites:');
  return { key, items: parseFavourites(value) };
};
const lastSavedNotes = () => {
  const [key, value] = lastSaved('cookandkeep:notes:');
  return { key, items: parseNotes(value) };
};

describe('store listeners', () => {
  beforeEach(() => jest.clearAllMocks());

  it('saves favourites under the signed-in user', async () => {
    const store = setupStore();
    store.dispatch(sessionStarted({ token: 't', user }));
    store.dispatch(favouriteAdded(meal));
    await flush();

    const saved = lastSavedFavourites();
    expect(saved.key).toBe(favouritesKey(7));
    expect(saved.items[meal.id]).toMatchObject({ name: 'Curry' });
  });

  it('saves a note for a recipe that is not a favourite', async () => {
    const store = setupStore();
    store.dispatch(sessionStarted({ token: 't', user }));
    store.dispatch(noteSaved({ meal, text: 'Add lime' }));
    await flush();

    const saved = lastSavedNotes();
    expect(saved.key).toBe(notesKey(7));
    expect(saved.items[meal.id]).toMatchObject({ text: 'Add lime' });
    expect(store.getState().favourites.items).toEqual({});
  });

  it('keeps notes when the favourite is removed', async () => {
    const store = setupStore();
    store.dispatch(sessionStarted({ token: 't', user }));
    store.dispatch(favouriteAdded(meal));
    store.dispatch(noteSaved({ meal, text: 'Add lime' }));
    store.dispatch(favouriteRemoved(meal.id));
    await flush();

    expect(store.getState().notes.items[meal.id]?.text).toBe('Add lime');
    expect(deletePhotoFile).not.toHaveBeenCalled();
  });

  it('does not write anything when nobody is signed in', async () => {
    const store = setupStore();
    store.dispatch(signedOut());
    store.dispatch(favouriteAdded(meal));
    await flush();
    expect(setItem).not.toHaveBeenCalled();
  });

  it('deletes a photo file when the photo is removed', async () => {
    const store = setupStore();
    store.dispatch(sessionStarted({ token: 't', user }));
    store.dispatch(photoAdded({ meal, photoFile: 'a.jpg' }));
    await flush();
    expect(deletePhotoFile).not.toHaveBeenCalled();

    store.dispatch(photoRemoved({ id: meal.id, photoFile: 'a.jpg' }));
    await flush();
    expect(deletePhotoFile).toHaveBeenCalledWith('a.jpg');
  });

  it('deletes the copied file of a photo over the limit of five', async () => {
    const store = setupStore();
    store.dispatch(sessionStarted({ token: 't', user }));
    for (let i = 1; i <= 6; i++) {
      store.dispatch(photoAdded({ meal, photoFile: `p${i}.jpg` }));
    }
    await flush();

    expect(store.getState().notes.items[meal.id]?.photos).toHaveLength(5);
    expect(deletePhotoFile).toHaveBeenCalledTimes(1);
    expect(deletePhotoFile).toHaveBeenCalledWith('p6.jpg');
  });

  it('remembers the dark mode choice', async () => {
    const store = setupStore();
    store.dispatch(themeModeChanged('dark'));
    await flush();
    expect(setItem).toHaveBeenCalledWith(
      'cookandkeep:settings',
      JSON.stringify({ themeMode: 'dark' }),
    );
  });
});
