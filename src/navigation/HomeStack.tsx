import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '@/features/meals/screens/HomeScreen';
import { DetailsScreen } from '@/features/meals/screens/DetailsScreen';
import { detailsOptions, stackOptions } from './detailsOptions';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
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
