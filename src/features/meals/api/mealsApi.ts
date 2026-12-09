import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  Category,
  MealDetail,
  MealSummary,
  RawCategory,
  RawMeal,
} from '../types';
import { toCategory, toMealDetail, toMealSummary } from '../utils/mappers';

export const MEALDB_URL = 'https://www.themealdb.com/api/json/v1/1/';

/** TheMealDB returns `{ meals: null }` when nothing matches. */
type MealsResponse = { meals: RawMeal[] | null };

/**
 * All TheMealDB calls. RTK Query caches each result by its arguments, so going
 * back to a category or re-opening a recipe is instant and needs no extra request.
 */
export const mealsApi = createApi({
  reducerPath: 'mealsApi',
  baseQuery: fetchBaseQuery({ baseUrl: MEALDB_URL, timeout: 15000 }),
  keepUnusedDataFor: 300,
  endpoints: builder => ({
    getCategories: builder.query<Category[], void>({
      query: () => 'categories.php',
      transformResponse: (r: { categories: RawCategory[] | null }) =>
        (r.categories ?? []).map(toCategory),
    }),
    getMealsByCategory: builder.query<MealSummary[], string>({
      query: category => ({ url: 'filter.php', params: { c: category } }),
      // filter.php doesn't include the category, so we add it for the cards.
      transformResponse: (r: MealsResponse, _meta, category) =>
        (r.meals ?? []).map(m => ({ ...toMealSummary(m), category })),
    }),
    searchMeals: builder.query<MealSummary[], string>({
      query: term => ({ url: 'search.php', params: { s: term } }),
      transformResponse: (r: MealsResponse) =>
        (r.meals ?? []).map(toMealSummary),
    }),
    /** Returns null if the id doesn't exist (TheMealDB answers 200 with null). */
    getMealById: builder.query<MealDetail | null, string>({
      query: id => ({ url: 'lookup.php', params: { i: id } }),
      transformResponse: (r: MealsResponse) =>
        r.meals?.[0] ? toMealDetail(r.meals[0]) : null,
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetMealsByCategoryQuery,
  useSearchMealsQuery,
  useGetMealByIdQuery,
} = mealsApi;
