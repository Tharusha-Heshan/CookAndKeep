import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@react-native-vector-icons/feather';
import { useAppSelector } from '@/app/hooks';
import { selectFavouritesCount } from '@/features/favourites/favouritesSlice';
import { ProfileScreen } from '@/features/settings/screens/ProfileScreen';
import { useTheme } from '@/theme';
import { FavouritesStack } from './FavouritesStack';
import { HomeStack } from './HomeStack';
import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

type FeatherName = React.ComponentProps<typeof Feather>['name'];
type TabIconProps = { color: string; size: number };

// Defined once at module level (not inside render) so React keeps them stable.
const tabIcon = (name: FeatherName) =>
  function TabIcon({ color, size }: TabIconProps) {
    return <Feather name={name} color={color} size={size} />;
  };

const TAB_ICONS: Record<keyof AppTabParamList, ReturnType<typeof tabIcon>> = {
  HomeTab: tabIcon('compass'),
  FavouritesTab: tabIcon('heart'),
  ProfileTab: tabIcon('user'),
};

export function AppTabs() {
  const { colors } = useTheme();
  const favouritesCount = useAppSelector(selectFavouritesCount);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { minHeight: 56 },
        tabBarIcon: TAB_ICONS[route.name],
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{ title: 'Discover', headerShown: false }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStack}
        options={{
          title: 'Favourites',
          headerShown: false,
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.accent },
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
