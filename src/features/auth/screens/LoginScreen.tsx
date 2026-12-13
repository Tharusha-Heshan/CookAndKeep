import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '@/app/hooks';
import { AppText, Banner, Button, TextField } from '@/components/ui';
import type { AuthScreenProps } from '@/navigation/types';
import { enterUp, MIN_TOUCH, useTheme } from '@/theme';
import { signIn } from '../authThunks';
import { AuthLayout } from '../components/AuthLayout';
import { LoginFormValues, loginSchema } from '../schemas';

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const { spacing } = useTheme();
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
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your recipes, notes and photos."
      footer={
        <>
          <Animated.View entering={enterUp(5)}>
            <Button
              testID="login-submit"
              title="Sign in"
              loading={isSubmitting}
              onPress={handleSubmit(onSubmit)}
            />
          </Animated.View>
          <Animated.View entering={enterUp(6)} style={styles.row}>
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
              <AppText variant="label" color="primaryText">
                Create an account
              </AppText>
            </Pressable>
          </Animated.View>
        </>
      }
    >
      <View style={{ gap: spacing.lg }}>
        {registeredName ? (
          <Banner
            tone="success"
            message={`Your account was created, ${registeredName}. Sign in to continue.`}
          />
        ) : null}
        {serverError ? (
          <Banner tone="error" message={serverError} testID="login-error" />
        ) : null}

        <Animated.View entering={enterUp(2)}>
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                testID="login-username"
                label="Username"
                icon="user"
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
        </Animated.View>
        <Animated.View entering={enterUp(3)}>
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
        </Animated.View>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  link: { minHeight: MIN_TOUCH, justifyContent: 'center' },
});
