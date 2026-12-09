import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '@/app/hooks';
import { StateView } from '@/components/ui';
import { selectAuthStatus } from '@/features/auth/authSlice';
import { useTheme } from '@/theme';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import { toNavigationTheme } from './navigationTheme';
import type { RootStackParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

/**
 * Auth flow: only one of the two groups is mounted, decided by the auth
 * status in Redux. Signing in/out swaps them, so the user can't "go back"
 * into the app after logging out.
 */
export function RootNavigator() {
  const theme = useTheme();
  const status = useAppSelector(selectAuthStatus);

  if (status === 'booting') {
    return (
      <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
        <StateView kind="loading" message="Getting your kitchen ready…" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={toNavigationTheme(theme)}>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {status === 'signedIn' ? (
          <Root.Screen name="App" component={AppTabs} />
        ) : (
          <Root.Screen name="Auth" component={AuthStack} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
