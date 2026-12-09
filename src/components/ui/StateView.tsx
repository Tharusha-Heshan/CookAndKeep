import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, IconName } from './Icon';

type Props =
  | { kind: 'loading'; message?: string }
  | {
      kind: 'error';
      message?: string;
      onRetry: () => void;
    }
  | {
      kind: 'empty';
      title: string;
      message?: string;
      icon?: IconName;
      action?: { title: string; onPress: () => void };
    };

/** One component for the three non-happy states of a screen. */
export function StateView(props: Props) {
  const { colors, spacing } = useTheme();

  return (
    <View
      style={[styles.container, { padding: spacing.xl, gap: spacing.md }]}
      testID={`state-${props.kind}`}
    >
      {props.kind === 'loading' && (
        <>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText color="textMuted">{props.message ?? 'Loading…'}</AppText>
        </>
      )}

      {props.kind === 'error' && (
        <>
          <Icon name="wifi-off" size={40} color="textMuted" />
          <AppText variant="subtitle">Something went wrong</AppText>
          <AppText color="textMuted" style={styles.center}>
            {props.message ??
              'We couldn’t load this. Check your connection and try again.'}
          </AppText>
          <Button title="Retry" icon="refresh-cw" onPress={props.onRetry} />
        </>
      )}

      {props.kind === 'empty' && (
        <>
          <Icon name={props.icon ?? 'inbox'} size={40} color="textMuted" />
          <AppText variant="subtitle" style={styles.center}>
            {props.title}
          </AppText>
          {props.message ? (
            <AppText color="textMuted" style={styles.center}>
              {props.message}
            </AppText>
          ) : null}
          {props.action ? (
            <Button
              title={props.action.title}
              variant="ghost"
              onPress={props.action.onPress}
            />
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
