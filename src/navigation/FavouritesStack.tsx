import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';
import { DetailsScreen } from '@/features/meals/screens/DetailsScreen';
import { detailsOptions, stackOptions } from './detailsOptions';
import type { FavouritesStackParamList } from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();

/** Favourites gets its own stack so Details opens without leaving the tab. */
export function FavouritesStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen
        name="Favourites"
        component={FavouritesScreen}
        // The screen draws its own large title (PageHeader).
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={detailsOptions}
      />
    </Stack.Navigator>
  );
}
