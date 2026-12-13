import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, IconButton, Logo } from '@/components/ui';
import { BRAND_RED, enterUp, useTheme } from '@/theme';

interface Props {
  title: string;
  subtitle: string;
  /** Shows a back arrow on the red band. */
  onBack?: () => void;
  children: React.ReactNode;
  /** Pinned to the bottom of the sheet, in the thumb zone. */
  footer: React.ReactNode;
}

/**
 * Shared shell for Login and Register: a brand-red band with the white
 * logo, and a rounded sheet that rises over it holding the form. The main
 * action sits at the bottom of the sheet, where the thumb rests.
 */
export function AuthLayout({
  title,
  subtitle,
  onBack,
  children,
  footer,
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const { top, bottom } = useSafeAreaInsets();

  return (
    <View style={[styles.flex, { backgroundColor: BRAND_RED }]}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.grow}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {/* ---------- Red band ---------- */}
          <View
            style={{
              paddingTop: top + (onBack ? spacing.xs : spacing.xxxl),
              paddingHorizontal: spacing.xl,
              paddingBottom: spacing.xxxl + radius.xl,
              gap: spacing.lg,
            }}
          >
            {onBack ? (
              <IconButton
                icon="arrow-left"
                rawColor="#FFFFFF"
                accessibilityLabel="Back"
                onPress={onBack}
                style={styles.back}
              />
            ) : null}
            <Animated.View entering={enterUp(0)}>
              <Logo variant="white" width={onBack ? 170 : 210} />
            </Animated.View>
          </View>

          {/* ---------- Sheet ---------- */}
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.background,
                borderTopLeftRadius: radius.xl,
                borderTopRightRadius: radius.xl,
                marginTop: -radius.xl,
                paddingHorizontal: spacing.xl,
                paddingTop: spacing.xxl,
                paddingBottom: bottom + spacing.xl,
              },
            ]}
          >
            <View style={styles.inner}>
              <Animated.View
                entering={enterUp(1)}
                style={{ gap: spacing.xs, marginBottom: spacing.xl }}
              >
                <AppText variant="display" accessibilityRole="header">
                  {title}
                </AppText>
                <AppText color="textSecondary">{subtitle}</AppText>
              </Animated.View>
              {children}
              <View style={styles.spacer} />
              <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
                {footer}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  sheet: { flexGrow: 1 },
  inner: { flexGrow: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  spacer: { flexGrow: 1 },
  back: { marginLeft: -12, alignSelf: 'flex-start' },
});
