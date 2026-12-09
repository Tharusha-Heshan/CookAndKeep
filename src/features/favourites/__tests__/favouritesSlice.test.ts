import { signedOut } from '@/features/auth/authSlice';
import type { MealSummary } from '@/features/meals/types';
import reducer, {
  favouriteAdded,
  favouriteRemoved,
  favouritesLoaded,
  FavouritesState,
  noteDeleted,
  noteSaved,
  photoDeleted,
  photoSet,
  selectFavouritesList,
  selectIsFavourite,
} from '../favouritesSlice';

const curry: MealSummary = {
  id: '52772',
  name: 'Chicken Curry',
  thumb: 'https://img/curry.jpg',
  category: 'Chicken',
  area: 'Indian',
};
const pie: MealSummary = { id: '52900', name: 'Apple Pie', thumb: 'pie.jpg' };

const empty: FavouritesState = { items: {} };
const wrap = (favourites: FavouritesState) => ({ favourites });

describe('favouritesSlice', () => {
  beforeEach(() => jest.spyOn(Date, 'now').mockReturnValue(1000));
  afterEach(() => jest.restoreAllMocks());

  it('adds a favourite with a snapshot and timestamp', () => {
    const state = reducer(empty, favouriteAdded(curry));
    expect(state.items['52772']).toEqual({ ...curry, addedAt: 1000 });
  });

  it('does not overwrite an existing favourite when added again', () => {
    const first = reducer(empty, favouriteAdded(curry));
    jest.spyOn(Date, 'now').mockReturnValue(5000);
    const second = reducer(first, favouriteAdded(curry));
    expect(second.items['52772'].addedAt).toBe(1000);
  });

  it('removes a favourite', () => {
    const state = reducer(
      reducer(empty, favouriteAdded(curry)),
      favouriteRemoved('52772'),
    );
    expect(state.items).toEqual({});
  });

  it('replaces state with data loaded from storage', () => {
    const loaded = { '52900': { ...pie, addedAt: 1 } };
    expect(reducer(empty, favouritesLoaded(loaded)).items).toEqual(loaded);
  });

  it('clears favourites on logout', () => {
    const state = reducer(reducer(empty, favouriteAdded(curry)), signedOut());
    expect(state).toEqual(empty);
  });

  it('selectors report membership and sort newest first', () => {
    let state = reducer(empty, favouriteAdded(curry));
    jest.spyOn(Date, 'now').mockReturnValue(2000);
    state = reducer(state, favouriteAdded(pie));

    expect(selectIsFavourite(wrap(state), '52772')).toBe(true);
    expect(selectIsFavourite(wrap(state), 'nope')).toBe(false);
    expect(selectFavouritesList(wrap(state)).map(f => f.id)).toEqual([
      '52900',
      '52772',
    ]);
  });

  describe('personal note & photo', () => {
    const saved = () => reducer(empty, favouriteAdded(curry));

    it('saves (trimmed), edits and deletes a note', () => {
      let state = reducer(saved(), noteSaved({ id: '52772', note: ' Yum ' }));
      expect(state.items['52772'].note).toBe('Yum');
      state = reducer(state, noteSaved({ id: '52772', note: 'Even better' }));
      expect(state.items['52772'].note).toBe('Even better');
      state = reducer(state, noteDeleted('52772'));
      expect(state.items['52772'].note).toBeUndefined();
    });

    it('sets, replaces and removes a photo', () => {
      let state = reducer(
        saved(),
        photoSet({ id: '52772', photoFile: 'a.jpg' }),
      );
      state = reducer(state, photoSet({ id: '52772', photoFile: 'b.jpg' }));
      expect(state.items['52772'].photoFile).toBe('b.jpg');
      state = reducer(state, photoDeleted('52772'));
      expect(state.items['52772'].photoFile).toBeUndefined();
    });

    it('ignores notes and photos for meals that are not favourites', () => {
      let state = reducer(empty, noteSaved({ id: 'x', note: 'hi' }));
      state = reducer(state, photoSet({ id: 'x', photoFile: 'a.jpg' }));
      expect(state).toEqual(empty);
    });
  });
});
