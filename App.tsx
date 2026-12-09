import React from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme';
import { AppText, Button, Screen, TextField } from '@/components/ui';

// Temporary preview of the UI kit; replaced by the navigator in the next feature.
function App() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';

  return (
    <SafeAreaProvider>
      <ThemeProvider scheme={scheme}>
        <StatusBar
          barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
        />
        <Screen scroll contentStyle={styles.preview}>
          <AppText variant="display">{'Cook & Keep'}</AppText>
          <AppText color="textMuted">Theme & UI kit preview</AppText>
          <TextField label="Username" icon="user" placeholder="emilys" />
          <TextField label="Password" icon="lock" password />
          <Button title="Sign in" icon="log-in" onPress={() => {}} />
          <Button title="Secondary" variant="ghost" onPress={() => {}} />
        </Screen>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ preview: { gap: 16 } });

export default App;
