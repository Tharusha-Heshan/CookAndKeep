/**
 * Integration test: the real store + listener middleware, with the storage
 * and file-system layers mocked. Checks that user actions are persisted and
 * that replaced/removed photos are deleted from disk.
 */
import { sessionStarted, signedOut } from '@/features/auth/authSlice';
import {
  favouriteAdded,
  favouriteRemoved,
  noteSaved,
  photoSet,
} from '@/features/favourites/favouritesSlice';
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

const lastSavedFavourites = () => {
  const calls = setItem.mock.calls.filter(([key]) =>
    String(key).startsWith('cookandkeep:favourites:'),
  );
  const [key, value] = calls[calls.length - 1];
  return { key, items: parseFavourites(value) };
};

describe('store listeners', () => {
  beforeEach(() => jest.clearAllMocks());

  it('saves favourites (with notes) under the signed-in user', async () => {
    const store = setupStore();
    store.dispatch(sessionStarted({ token: 't', user }));
    store.dispatch(favouriteAdded(meal));
    store.dispatch(noteSaved({ id: meal.id, note: 'Add lime' }));
    await flush();

    const saved = lastSavedFavourites();
    expect(saved.key).toBe(favouritesKey(7));
    expect(saved.items[meal.id]).toMatchObject({
      name: 'Curry',
      note: 'Add lime',
    });
  });

  it('does not write anything when nobody is signed in', async () => {
    const store = setupStore();
    store.dispatch(signedOut());
    store.dispatch(favouriteAdded(meal));
    await flush();
    expect(setItem).not.toHaveBeenCalled();
  });

  it('deletes the old photo file when a photo is replaced or the favourite removed', async () => {
    const store = setupStore();
    store.dispatch(sessionStarted({ token: 't', user }));
    store.dispatch(favouriteAdded(meal));
    store.dispatch(photoSet({ id: meal.id, photoFile: 'old.jpg' }));
    await flush();
    expect(deletePhotoFile).not.toHaveBeenCalled();

    store.dispatch(photoSet({ id: meal.id, photoFile: 'new.jpg' }));
    await flush();
    expect(deletePhotoFile).toHaveBeenCalledWith('old.jpg');

    store.dispatch(favouriteRemoved(meal.id));
    await flush();
    expect(deletePhotoFile).toHaveBeenCalledWith('new.jpg');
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
