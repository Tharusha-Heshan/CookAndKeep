import {
  favouritesKey,
  parseFavourites,
  serializeFavourites,
} from '../persistence';
import type { Favourite } from '../types';

const items: Record<string, Favourite> = {
  '52772': {
    id: '52772',
    name: 'Chicken Curry',
    thumb: 'curry.jpg',
    category: 'Chicken',
    addedAt: 1700000000000,
  },
};

describe('favourites persistence', () => {
  it('round-trips through serialize → parse', () => {
    expect(parseFavourites(serializeFavourites(items))).toEqual(items);
  });

  it('returns an empty list for missing or corrupt data', () => {
    expect(parseFavourites(null)).toEqual({});
    expect(parseFavourites('not json{')).toEqual({});
    expect(parseFavourites(JSON.stringify({ version: 99, items }))).toEqual({});
  });

  it('skips broken entries but keeps valid ones', () => {
    const raw = JSON.stringify({
      version: 1,
      items: { ...items, bad: { id: 'bad', name: 42 } },
    });
    expect(Object.keys(parseFavourites(raw))).toEqual(['52772']);
  });

  it('stores favourites per user', () => {
    expect(favouritesKey(1)).not.toBe(favouritesKey(2));
  });
});
