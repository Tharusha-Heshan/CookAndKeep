import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';
import { DetailsScreen } from '@/features/meals/screens/DetailsScreen';
import type { FavouritesStackParamList } from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();

/** Favourites gets its own stack so Details opens without leaving the tab. */
export function FavouritesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ title: 'My cookbook' }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Recipe' }}
      />
    </Stack.Navigator>
  );
}
