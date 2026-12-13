import { signedOut } from '@/features/auth/authSlice';
import type { MealSummary } from '@/features/meals/types';
import reducer, {
  noteSaved,
  noteTextDeleted,
  NotesState,
  photoAdded,
  photoRemoved,
  selectNotesList,
  selectNotesStats,
} from '../notesSlice';
import { MAX_PHOTOS } from '../types';

const curry: MealSummary = {
  id: '52772',
  name: 'Chicken Curry',
  thumb: 'curry.jpg',
  category: 'Chicken',
  area: 'Indian',
};
const pie: MealSummary = { id: '52900', name: 'Apple Pie', thumb: 'pie.jpg' };

const empty: NotesState = { items: {} };
const wrap = (notes: NotesState) => ({ notes });

describe('notesSlice', () => {
  beforeEach(() => jest.spyOn(Date, 'now').mockReturnValue(1000));
  afterEach(() => jest.restoreAllMocks());

  it('saves a trimmed note with a snapshot of the meal', () => {
    const state = reducer(empty, noteSaved({ meal: curry, text: ' Yum ' }));
    expect(state.items['52772']).toEqual({
      ...curry,
      text: 'Yum',
      photos: [],
      updatedAt: 1000,
    });
  });

  it('ignores a blank note', () => {
    expect(reducer(empty, noteSaved({ meal: curry, text: '   ' }))).toEqual(
      empty,
    );
  });

  it('edits a note and moves it to the top of the list', () => {
    let state = reducer(empty, noteSaved({ meal: curry, text: 'a' }));
    jest.spyOn(Date, 'now').mockReturnValue(2000);
    state = reducer(state, noteSaved({ meal: pie, text: 'b' }));
    jest.spyOn(Date, 'now').mockReturnValue(3000);
    state = reducer(state, noteSaved({ meal: curry, text: 'better' }));

    expect(state.items['52772'].text).toBe('better');
    expect(selectNotesList(wrap(state)).map(n => n.id)).toEqual([
      '52772',
      '52900',
    ]);
  });

  it('adds photos up to the limit and ignores the rest', () => {
    let state = empty;
    for (let i = 0; i < MAX_PHOTOS + 2; i++) {
      state = reducer(
        state,
        photoAdded({ meal: curry, photoFile: `${i}.jpg` }),
      );
    }
    expect(state.items['52772'].photos).toEqual([
      '0.jpg',
      '1.jpg',
      '2.jpg',
      '3.jpg',
      '4.jpg',
    ]);
  });

  it('keeps the entry while it has a photo or text, and drops it when empty', () => {
    let state = reducer(empty, noteSaved({ meal: curry, text: 'hi' }));
    state = reducer(state, photoAdded({ meal: curry, photoFile: 'a.jpg' }));

    state = reducer(state, noteTextDeleted('52772'));
    expect(state.items['52772']).toMatchObject({ photos: ['a.jpg'] });
    expect(state.items['52772'].text).toBeUndefined();

    state = reducer(state, photoRemoved({ id: '52772', photoFile: 'a.jpg' }));
    expect(state.items).toEqual({});
  });

  it('counts written notes and all photos', () => {
    let state = reducer(empty, noteSaved({ meal: curry, text: 'hi' }));
    state = reducer(state, photoAdded({ meal: curry, photoFile: 'a.jpg' }));
    state = reducer(state, photoAdded({ meal: pie, photoFile: 'b.jpg' }));
    state = reducer(state, photoAdded({ meal: pie, photoFile: 'c.jpg' }));
    expect(selectNotesStats(wrap(state))).toEqual({ notes: 1, photos: 3 });
  });

  it('clears notes on logout', () => {
    const state = reducer(
      reducer(empty, noteSaved({ meal: curry, text: 'hi' })),
      signedOut(),
    );
    expect(state).toEqual(empty);
  });
});
