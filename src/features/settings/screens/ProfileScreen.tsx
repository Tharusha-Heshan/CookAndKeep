import React from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppText, Button, Screen } from '@/components/ui';
import { selectUser, signedOut } from '@/features/auth/authSlice';

// Placeholder: the full profile arrives with the auth/settings features.
export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  return (
    <Screen edges={['bottom']}>
      <AppText variant="title">{user?.firstName}</AppText>
      <Button title="Log out" onPress={() => dispatch(signedOut())} />
    </Screen>
  );
}
