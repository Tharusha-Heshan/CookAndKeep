/* ---------- App models (what screens use) ---------- */

export interface Category {
  id: string;
  name: string;
  thumb: string;
  description: string;
}

/** What a card needs. Search results include category/area; filter results don't. */
export interface MealSummary {
  id: string;
  name: string;
  thumb: string;
  category?: string;
  area?: string;
}

export interface Ingredient {
  name: string;
  measure: string;
}

export interface MealDetail extends MealSummary {
  instructions: string[];
  ingredients: Ingredient[];
  tags: string[];
  youtubeUrl?: string;
  sourceUrl?: string;
}

/* ---------- Raw TheMealDB shapes ---------- */

export interface RawCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

/** Full meal from lookup.php / search.php (strIngredient1..20, strMeasure1..20). */
export interface RawMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory?: string | null;
  strArea?: string | null;
  strInstructions?: string | null;
  strTags?: string | null;
  strYoutube?: string | null;
  strSource?: string | null;
  [key: string]: string | null | undefined;
}
