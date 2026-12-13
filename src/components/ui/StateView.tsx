import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { enterUp, useTheme } from '@/theme';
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

/**
 * The three non-happy states of a screen. Empty and error states always
 * say what to do next and offer the action to do it.
 */
export function StateView(props: Props) {
  const { colors, spacing } = useTheme();

  const badge = (icon: IconName, tone: 'brand' | 'muted') => (
    <View
      style={[
        styles.badge,
        {
          backgroundColor:
            tone === 'brand' ? colors.primaryTint : colors.surfaceAlt,
          marginBottom: spacing.sm,
        },
      ]}
    >
      <Icon
        name={icon}
        size={28}
        rawColor={tone === 'brand' ? colors.primaryText : colors.textMuted}
      />
    </View>
  );

  return (
    <View
      style={[styles.container, { padding: spacing.xl }]}
      testID={`state-${props.kind}`}
    >
      {props.kind === 'loading' && (
        <Animated.View
          entering={enterUp()}
          style={[styles.center, { gap: spacing.md }]}
        >
          <ActivityIndicator size="large" color={colors.primaryText} />
          <AppText color="textMuted">{props.message ?? 'Loading…'}</AppText>
        </Animated.View>
      )}

      {props.kind === 'error' && (
        <Animated.View
          entering={enterUp()}
          style={[styles.center, { gap: spacing.sm }]}
        >
          {badge('wifi-off', 'muted')}
          <AppText variant="title" style={styles.text}>
            Something went wrong
          </AppText>
          <AppText color="textSecondary" style={styles.text}>
            {props.message ??
              'We couldn’t load this. Check your connection and try again.'}
          </AppText>
          <Button
            title="Try again"
            icon="refresh-cw"
            onPress={props.onRetry}
            style={{ marginTop: spacing.lg }}
          />
        </Animated.View>
      )}

      {props.kind === 'empty' && (
        <Animated.View
          entering={enterUp()}
          style={[styles.center, { gap: spacing.sm }]}
        >
          {badge(props.icon ?? 'inbox', 'brand')}
          <AppText variant="title" style={styles.text}>
            {props.title}
          </AppText>
          {props.message ? (
            <AppText color="textSecondary" style={styles.text}>
              {props.message}
            </AppText>
          ) : null}
          {props.action ? (
            <Button
              title={props.action.title}
              variant="secondary"
              onPress={props.action.onPress}
              style={{ marginTop: spacing.lg }}
            />
          ) : null}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', maxWidth: 360 },
  text: { textAlign: 'center' },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
