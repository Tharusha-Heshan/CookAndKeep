import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

interface Props {
  children: React.ReactNode;
  /** Wrap content in a ScrollView (forms, long content). */
  scroll?: boolean;
  /** Safe-area edges to pad. Screens under a navigation header use ['bottom']. */
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Base screen: themed background, safe areas, keyboard handling and a
 * readable max width so layouts don't stretch on tablets.
 */
export function Screen({
  children,
  scroll = false,
  edges = ['top', 'bottom'],
  contentStyle,
}: Props) {
  const { colors, spacing } = useTheme();
  const inner = [styles.inner, { padding: spacing.lg }, contentStyle];

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.flex, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={[styles.grow, inner]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, inner]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  inner: { width: '100%', maxWidth: 640, alignSelf: 'center' },
});
