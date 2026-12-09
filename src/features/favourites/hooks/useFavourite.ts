import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { MealSummary } from '@/features/meals/types';
import {
  favouriteAdded,
  favouriteRemoved,
  selectFavouriteById,
} from '../favouritesSlice';
import { confirmRemoveFavourite } from '../utils/confirmRemove';

/** Favourite state + toggle for one meal, shared by cards, Details and the list. */
export function useFavourite(meal: MealSummary) {
  const dispatch = useAppDispatch();
  const favourite = useAppSelector(s => selectFavouriteById(s, meal.id));
  const isFavourite = favourite !== undefined;

  const toggle = useCallback(() => {
    if (favourite) {
      confirmRemoveFavourite(favourite, () =>
        dispatch(favouriteRemoved(meal.id)),
      );
    } else {
      dispatch(favouriteAdded(meal));
    }
  }, [dispatch, favourite, meal]);

  return { isFavourite, toggle };
}
