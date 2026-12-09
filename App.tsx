import React, { useEffect } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store } from '@/app/store';
import { useAppDispatch } from '@/app/hooks';
import { signedOut } from '@/features/auth/authSlice';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ThemeProvider } from '@/theme';

function AppContent() {
  const dispatch = useAppDispatch();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';

  // Temporary: session restore from the Keychain is added with the auth feature.
  useEffect(() => {
    dispatch(signedOut());
  }, [dispatch]);

  return (
    <ThemeProvider scheme={scheme}>
      <StatusBar
        barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
      />
      <RootNavigator />
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}
