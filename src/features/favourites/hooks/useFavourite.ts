import { useCallback } from 'react';
import { useAppDispatch, useAppSelector, useAppStore } from '@/app/hooks';
import { useToast } from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import {
  favouriteAdded,
  favouriteRemoved,
  selectFavouriteById,
  selectIsFavourite,
} from '../favouritesSlice';

/**
 * Removes a favourite and offers Undo in a toast. Undo restores the entry
 * exactly (same saved date, so the same place in the list).
 */
export function useRemoveFavourite() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const toast = useToast();

  return useCallback(
    (id: string, name: string) => {
      const saved = selectFavouriteById(store.getState(), id);
      dispatch(favouriteRemoved(id));
      toast.show({
        message: `Removed ${name}`,
        icon: 'trash-2',
        action: saved
          ? {
              label: 'Undo',
              // Skip prepare() so the original timestamp is kept.
              onPress: () =>
                dispatch({ type: favouriteAdded.type, payload: saved }),
            }
          : undefined,
      });
    },
    [dispatch, store, toast],
  );
}

/**
 * Favourite state + toggle for one meal, shared by cards, Details and the
 * list. Saving confirms with a short toast; removing offers Undo.
 */
export function useFavourite(meal: MealSummary) {
  const dispatch = useAppDispatch();
  const toast = useToast();
  const remove = useRemoveFavourite();
  const isFavourite = useAppSelector(s => selectIsFavourite(s, meal.id));

  const toggle = useCallback(() => {
    if (isFavourite) {
      remove(meal.id, meal.name);
    } else {
      dispatch(favouriteAdded(meal));
      toast.show({ message: 'Saved to your cookbook', icon: 'heart' });
    }
  }, [dispatch, isFavourite, meal, remove, toast]);

  return { isFavourite, toggle };
}
