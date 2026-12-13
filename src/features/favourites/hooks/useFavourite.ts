import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { MealSummary } from '@/features/meals/types';
import {
  favouriteAdded,
  favouriteRemoved,
  selectIsFavourite,
} from '../favouritesSlice';

/**
 * Favourite state + toggle for one meal, shared by cards, Details and the
 * list. Removing a favourite never touches the user's notes or photos, so
 * there is nothing to confirm.
 */
export function useFavourite(meal: MealSummary) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(s => selectIsFavourite(s, meal.id));

  const toggle = useCallback(() => {
    dispatch(isFavourite ? favouriteRemoved(meal.id) : favouriteAdded(meal));
  }, [dispatch, isFavourite, meal]);

  return { isFavourite, toggle };
}
