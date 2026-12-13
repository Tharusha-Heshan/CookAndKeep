import React, { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, Banner, Button, TextField } from '@/components/ui';
import type { IconName } from '@/components/ui';
import type { AuthScreenProps } from '@/navigation/types';
import { getErrorMessage } from '@/services/http/errors';
import { enterUp, useTheme } from '@/theme';
import { useRegisterMutation } from '../api/authApi';
import { AuthLayout } from '../components/AuthLayout';
import { RegisterFormValues, registerSchema } from '../schemas';

type FieldConfig = {
  name: keyof RegisterFormValues;
  label: string;
  icon: IconName;
  password?: boolean;
  keyboardType?: 'email-address';
  autoCapitalize?: 'words' | 'none';
};

const FIELDS: FieldConfig[] = [
  {
    name: 'firstName',
    label: 'First name',
    icon: 'user',
    autoCapitalize: 'words',
  },
  {
    name: 'lastName',
    label: 'Last name',
    icon: 'user',
    autoCapitalize: 'words',
  },
  { name: 'username', label: 'Username', icon: 'at-sign' },
  {
    name: 'email',
    label: 'Email',
    icon: 'mail',
    keyboardType: 'email-address',
  },
  { name: 'password', label: 'Password', icon: 'lock', password: true },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    icon: 'lock',
    password: true,
  },
];

export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { spacing } = useTheme();
  const [register] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = async ({
    confirmPassword: _,
    ...body
  }: RegisterFormValues) => {
    setServerError(null);
    try {
      const user = await register(body).unwrap();
      // Registration is simulated by DummyJSON, so we send the user back to log in.
      navigation.popTo('Login', { registeredName: user.firstName });
    } catch (e) {
      setServerError(getErrorMessage(e, 'Could not create your account.'));
    }
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Start saving recipes, notes and photos of your dishes."
      onBack={() => navigation.goBack()}
      footer={
        <Animated.View entering={enterUp(FIELDS.length + 2)}>
          <Button
            testID="register-submit"
            title="Create account"
            icon="user-plus"
            loading={isSubmitting}
            onPress={handleSubmit(onSubmit)}
          />
        </Animated.View>
      }
    >
      <View style={{ gap: spacing.lg }}>
        {serverError ? <Banner tone="error" message={serverError} /> : null}
        {GROUPS.map((group, g) => (
          <View key={group.title} style={{ gap: spacing.md }}>
            <AppText
              variant="caption"
              color="textMuted"
              style={g > 0 ? { marginTop: spacing.md } : undefined}
            >
              {group.title}
            </AppText>
            {group.fields.map(f => (
              <Animated.View key={f.name} entering={enterUp(f.order + 2)}>
                <Controller
                  control={control}
                  name={f.name}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextField
                      testID={`register-${f.name}`}
                      label={f.label}
                      icon={f.icon}
                      password={f.password}
                      keyboardType={f.keyboardType}
                      autoCapitalize={f.autoCapitalize ?? 'none'}
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors[f.name]?.message}
                    />
                  )}
                />
              </Animated.View>
            ))}
          </View>
        ))}
      </View>
    </AuthLayout>
  );
}

/** Fields in three groups (name, account, password), in display order. */
const GROUPS = [
  { title: 'Your name', names: ['firstName', 'lastName'] },
  { title: 'Account', names: ['username', 'email'] },
  { title: 'Password', names: ['password', 'confirmPassword'] },
].map(g => ({
  title: g.title,
  fields: g.names.map(n => {
    const order = FIELDS.findIndex(f => f.name === n);
    return { ...FIELDS[order], order };
  }),
}));
