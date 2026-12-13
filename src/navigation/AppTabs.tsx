import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ProfileScreen } from '@/features/settings/screens/ProfileScreen';
import { FavouritesStack } from './FavouritesStack';
import { HomeStack } from './HomeStack';
import { TabBar } from './TabBar';
import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

// Module-level so React keeps the component identity stable.
const renderTabBar = (props: React.ComponentProps<typeof TabBar>) => (
  <TabBar {...props} />
);

export function AppTabs() {
  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
        // Cross-fade between tabs instead of a hard cut.
        animation: 'fade',
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{ title: 'Discover' }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStack}
        options={{ title: 'Favourites' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
