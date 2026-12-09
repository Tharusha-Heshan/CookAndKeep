import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
import { useTheme } from '@/theme';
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
    <Screen scroll contentStyle={[styles.content, { gap: spacing.lg }]}>
      <View style={[styles.brand, { gap: spacing.sm }]}>
        <View
          style={[
            styles.logo,
            { backgroundColor: colors.primary, borderRadius: radius.lg },
          ]}
        >
          <Icon name="book-open" size={32} rawColor={colors.onPrimary} />
        </View>
        <AppText variant="display">{'Cook & Keep'}</AppText>
        <AppText color="textMuted" style={styles.center}>
          Discover recipes. Keep your own notes and photos.
        </AppText>
      </View>

      {registeredName ? (
        <Banner
          tone="success"
          message={`Welcome, ${registeredName}! Your account was created. DummyJSON only simulates sign-up, so please sign in with a demo account such as emilys / emilyspass.`}
        />
      ) : null}
      {serverError ? (
        <Banner tone="error" message={serverError} testID="login-error" />
      ) : null}

      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            testID="login-username"
            label="Username"
            icon="user"
            placeholder="e.g. emilys"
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
        icon="log-in"
        loading={isSubmitting}
        onPress={handleSubmit(onSubmit)}
      />
      <AppText variant="caption" color="textMuted" style={styles.center}>
        Demo account: emilys / emilyspass
      </AppText>

      <View style={[styles.row, { gap: spacing.xs }]}>
        <AppText color="textMuted">New here?</AppText>
        <Button
          title="Create an account"
          variant="ghost"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  brand: { alignItems: 'center' },
  logo: {
    width: 64,
    height: 64,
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
});
