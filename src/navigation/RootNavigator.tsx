import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useAppSelector } from '@/app/hooks';
import { Logo } from '@/components/ui';
import { selectAuthStatus } from '@/features/auth/authSlice';
import { BRAND_RED, useTheme } from '@/theme';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import { toNavigationTheme } from './navigationTheme';
import type { RootStackParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

/**
 * Same brand-red screen and white mark as the native splash, so launch
 * reads as one continuous moment while the session is restored. The mark
 * breathes gently instead of showing a spinner.
 */
function BootSplash() {
  const breathe = useSharedValue(0);
  useEffect(() => {
    breathe.value = withRepeat(
      withTiming(1, {
        duration: 1100,
        easing: Easing.inOut(Easing.quad),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      true,
    );
  }, [breathe]);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.04 * breathe.value }],
    opacity: 0.85 + 0.15 * breathe.value,
  }));

  return (
    <View
      style={[styles.splash, { backgroundColor: BRAND_RED }]}
      accessibilityLabel="Getting your kitchen ready"
    >
      <StatusBar barStyle="light-content" />
      <Animated.View style={style}>
        <Logo variant="mark" onBrand width={96} />
      </Animated.View>
    </View>
  );
}

/**
 * Auth flow: only one of the two groups is mounted, decided by the auth
 * status in Redux. Signing in/out swaps them (with a cross-fade), so the
 * user can't "go back" into the app after logging out.
 */
export function RootNavigator() {
  const theme = useTheme();
  const status = useAppSelector(selectAuthStatus);

  if (status === 'booting') {
    return <BootSplash />;
  }

  return (
    <NavigationContainer theme={toNavigationTheme(theme)}>
      <Root.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          animationDuration: 300,
        }}
      >
        {status === 'signedIn' ? (
          <Root.Screen name="App" component={AppTabs} />
        ) : (
          <Root.Screen name="Auth" component={AuthStack} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
