import type { RawMeal } from '../types';
import {
  parseIngredients,
  parseInstructions,
  parseTags,
  splitStep,
  thumbnail,
  toMealDetail,
} from '../utils/mappers';

const rawMeal: RawMeal = {
  idMeal: '52772',
  strMeal: ' Teriyaki Chicken Casserole ',
  strMealThumb: 'https://www.themealdb.com/images/media/meals/abc.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strInstructions:
    'STEP 1\r\nPreheat oven.\r\n\r\nSTEP 2\r\nBake for 30 minutes.',
  strTags: 'Meat, Casserole,',
  strYoutube: '',
  strSource: null,
  strIngredient1: 'soy sauce',
  strMeasure1: '3/4 cup',
  strIngredient2: '  water ',
  strMeasure2: null,
  strIngredient3: '',
  strMeasure3: '1 tsp',
  strIngredient4: null,
  strIngredient20: 'brown rice',
  strMeasure20: '3 cups',
};

describe('parseIngredients', () => {
  it('pairs ingredients with measures and skips blank slots', () => {
    expect(parseIngredients(rawMeal)).toEqual([
      { name: 'soy sauce', measure: '3/4 cup' },
      { name: 'water', measure: '' },
      { name: 'brown rice', measure: '3 cups' },
    ]);
  });

  it('returns an empty list when a meal has no ingredients', () => {
    expect(
      parseIngredients({ idMeal: '1', strMeal: 'Air', strMealThumb: '' }),
    ).toEqual([]);
  });
});

describe('parseInstructions', () => {
  it('splits into steps and drops "STEP n" labels and blank lines', () => {
    expect(parseInstructions(rawMeal.strInstructions)).toEqual([
      'Preheat oven.',
      'Bake for 30 minutes.',
    ]);
  });

  it('handles missing instructions', () => {
    expect(parseInstructions(null)).toEqual([]);
  });
});

describe('toMealDetail', () => {
  it('maps a raw TheMealDB meal into the app model', () => {
    const meal = toMealDetail(rawMeal);
    expect(meal).toMatchObject({
      id: '52772',
      name: 'Teriyaki Chicken Casserole',
      category: 'Chicken',
      area: 'Japanese',
      tags: ['Meat', 'Casserole'],
    });
    // Empty strings/nulls become undefined so the UI can simply check them.
    expect(meal.youtubeUrl).toBeUndefined();
    expect(meal.sourceUrl).toBeUndefined();
  });
});

describe('small helpers', () => {
  it('parseTags ignores empty entries', () => {
    expect(parseTags(' ,Soup,, Spicy ')).toEqual(['Soup', 'Spicy']);
    expect(parseTags(undefined)).toEqual([]);
  });

  it('thumbnail appends the size suffix', () => {
    expect(thumbnail('https://x/y.jpg', 'medium')).toBe(
      'https://x/y.jpg/medium',
    );
    expect(thumbnail('', 'small')).toBe('');
  });
});

describe('splitStep', () => {
  it('splits a short lead-in into a title', () => {
    expect(splitStep('Cook the meat: Place the flank steak in a pot.')).toEqual(
      { title: 'Cook the meat', body: 'Place the flank steak in a pot.' },
    );
  });

  it('keeps a plain step whole', () => {
    expect(splitStep('Preheat the oven to 180C.')).toEqual({
      body: 'Preheat the oven to 180C.',
    });
  });

  it('ignores colons inside a sentence', () => {
    const text = 'Mix well. Then add: salt, pepper and oil.';
    expect(splitStep(text)).toEqual({ body: text });
  });

  it('drops a leading step number', () => {
    expect(splitStep('2. Bake: 30 minutes until golden.')).toEqual({
      title: 'Bake',
      body: '30 minutes until golden.',
    });
  });
});
