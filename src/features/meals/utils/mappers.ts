import type {
  Category,
  Ingredient,
  MealDetail,
  MealSummary,
  RawCategory,
  RawMeal,
} from '../types';

/** TheMealDB stores up to 20 numbered ingredient/measure pairs per meal. */
const MAX_INGREDIENTS = 20;

const clean = (value: string | null | undefined): string =>
  (value ?? '').trim();

const optional = (value: string | null | undefined): string | undefined =>
  clean(value) || undefined;

/** Collects strIngredientN / strMeasureN into a list, skipping blanks. */
export function parseIngredients(raw: RawMeal): Ingredient[] {
  const result: Ingredient[] = [];
  for (let i = 1; i <= MAX_INGREDIENTS; i++) {
    const name = clean(raw[`strIngredient${i}`]);
    if (name) {
      result.push({ name, measure: clean(raw[`strMeasure${i}`]) });
    }
  }
  return result;
}

/** Splits the instructions blob into readable steps (drops "STEP 1" labels). */
export function parseInstructions(text: string | null | undefined): string[] {
  return clean(text)
    .split(/\r?\n+/)
    .map(line => line.trim())
    .filter(line => line.length > 0 && !/^step\s*\d+\.?$/i.test(line));
}

export const parseTags = (tags: string | null | undefined): string[] =>
  clean(tags)
    .split(',')
    .map(t => t.trim())
    .filter(Boolean);

export const toCategory = (raw: RawCategory): Category => ({
  id: raw.idCategory,
  name: raw.strCategory,
  thumb: raw.strCategoryThumb,
  description: clean(raw.strCategoryDescription),
});

export const toMealSummary = (raw: RawMeal): MealSummary => ({
  id: raw.idMeal,
  name: clean(raw.strMeal),
  thumb: raw.strMealThumb,
  category: optional(raw.strCategory),
  area: optional(raw.strArea),
});

export const toMealDetail = (raw: RawMeal): MealDetail => ({
  ...toMealSummary(raw),
  instructions: parseInstructions(raw.strInstructions),
  ingredients: parseIngredients(raw),
  tags: parseTags(raw.strTags),
  youtubeUrl: optional(raw.strYoutube),
  sourceUrl: optional(raw.strSource),
});

/** TheMealDB serves resized images by suffixing the URL. */
export const thumbnail = (
  url: string,
  size: 'preview' | 'small' | 'medium' | 'large',
) => (url ? `${url}/${size}` : url);

export interface RecipeStep {
  /** Short lead-in such as "Cook the meat", when the step has one. */
  title?: string;
  body: string;
}

/**
 * Splits "Cook the meat: Place the steak…" into a title and the instruction,
 * and drops leading numbers like "1." (the screen numbers steps itself).
 * Only a short lead-in without sentence punctuation counts as a title.
 */
export function splitStep(text: string): RecipeStep {
  const step = text.replace(/^\s*\d{1,2}[.)]\s+/, '').trim();
  const match = /^([^:.!?]{2,48}):\s+([\s\S]+)$/.exec(step);
  return match
    ? { title: match[1].trim(), body: match[2].trim() }
    : { body: step };
}
