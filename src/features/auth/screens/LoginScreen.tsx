import React from 'react';
import { useAppDispatch } from '@/app/hooks';
import { AppText, Button, Screen } from '@/components/ui';
import { sessionStarted } from '../authSlice';

// Placeholder: the real form arrives with the auth feature.
export function LoginScreen() {
  const dispatch = useAppDispatch();
  return (
    <Screen>
      <AppText variant="title">Cook & Keep</AppText>
      <Button
        title="Continue (demo)"
        onPress={() =>
          dispatch(
            sessionStarted({
              token: 'demo',
              user: {
                id: 0,
                username: 'demo',
                email: 'demo@example.com',
                firstName: 'Demo',
                lastName: 'User',
              },
            }),
          )
        }
      />
    </Screen>
  );
}
