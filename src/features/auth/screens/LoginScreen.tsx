import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '@/app/hooks';
import {
  AppText,
  Banner,
  Button,
  Icon,
  Screen,
  TextField,
} from '@/components/ui';
import type { AuthScreenProps } from '@/navigation/types';
import { MIN_TOUCH, useTheme } from '@/theme';
import { signIn } from '../authThunks';
import { LoginFormValues, loginSchema } from '../schemas';

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const { colors, spacing, radius } = useTheme();
  const [serverError, setServerError] = useState<string | null>(null);
  const registeredName = route.params?.registeredName;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await dispatch(signIn(values)).unwrap();
      // No navigate() needed: RootNavigator swaps to the tabs when signed in.
    } catch (message) {
      setServerError(String(message));
    }
  };

  return (
    <Screen scroll contentStyle={[styles.content, { gap: spacing.xl }]}>
      {/* ---------- Wordmark ---------- */}
      <View style={{ gap: spacing.lg }}>
        <View
          style={[
            styles.mark,
            { backgroundColor: colors.primary, borderRadius: radius.md },
          ]}
        >
          <Icon name="book-open" size={24} rawColor={colors.onPrimary} />
        </View>
        <View style={{ gap: spacing.xs }}>
          <AppText variant="display" accessibilityRole="header">
            {'Cook & Keep'}
          </AppText>
          <AppText color="textSecondary">
            Find recipes, save your favourites and keep your own notes and
            photos for each one.
          </AppText>
        </View>
      </View>

      {registeredName ? (
        <Banner
          tone="success"
          message={`Your account was created, ${registeredName}. DummyJSON only simulates sign-up, so sign in with a demo account such as emilys / emilyspass.`}
        />
      ) : null}
      {serverError ? (
        <Banner tone="error" message={serverError} testID="login-error" />
      ) : null}

      {/* ---------- Form ---------- */}
      <View style={{ gap: spacing.lg }}>
        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              testID="login-username"
              label="Username"
              icon="user"
              placeholder="emilys"
              autoComplete="username"
              textContentType="username"
              returnKeyType="next"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.username?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              testID="login-password"
              label="Password"
              icon="lock"
              password
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={() => handleSubmit(onSubmit)()}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
            />
          )}
        />
        <Button
          testID="login-submit"
          title="Sign in"
          loading={isSubmitting}
          onPress={handleSubmit(onSubmit)}
          style={{ marginTop: spacing.xs }}
        />
        <AppText variant="caption" color="textMuted" style={styles.center}>
          Demo account: emilys / emilyspass
        </AppText>
      </View>

      <View style={styles.row}>
        <AppText color="textSecondary">New here?</AppText>
        <Pressable
          onPress={() => navigation.navigate('Register')}
          accessibilityRole="link"
          hitSlop={8}
          style={({ pressed }) => [
            styles.link,
            { paddingHorizontal: spacing.sm, opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <AppText variant="label" color="primary">
            Create an account
          </AppText>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  mark: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  link: { minHeight: MIN_TOUCH, justifyContent: 'center' },
});
