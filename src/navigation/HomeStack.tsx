import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GreetingHeader } from '@/features/auth/components/GreetingHeader';
import { HomeScreen } from '@/features/meals/screens/HomeScreen';
import { DetailsScreen } from '@/features/meals/screens/DetailsScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerTitle: GreetingHeader }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Recipe' }}
      />
    </Stack.Navigator>
  );
}
