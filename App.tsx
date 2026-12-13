import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { bootstrapApp } from '@/app/bootstrap';
import { useAppDispatch } from '@/app/hooks';
import { store } from '@/app/store';
import { useResolvedScheme } from '@/features/settings/hooks/useResolvedScheme';
import { ToastProvider } from '@/components/ui';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ThemeProvider } from '@/theme';

function AppContent() {
  const dispatch = useAppDispatch();
  const scheme = useResolvedScheme();

  // Load the saved theme, then resume the session from the Keychain.
  useEffect(() => {
    dispatch(bootstrapApp());
  }, [dispatch]);

  return (
    <ThemeProvider scheme={scheme}>
      <StatusBar
        barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
      />
      <ToastProvider>
        <RootNavigator />
      </ToastProvider>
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
