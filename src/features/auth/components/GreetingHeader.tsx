import React from 'react';
import { View } from 'react-native';
import { useAppSelector } from '@/app/hooks';
import { AppText } from '@/components/ui';
import { selectUser } from '../authSlice';

/** Header title for Home: greets the signed-in user by first name. */
export function GreetingHeader() {
  const user = useAppSelector(selectUser);
  return (
    <View>
      <AppText variant="caption" color="textMuted">
        What are we cooking today?
      </AppText>
      <AppText variant="subtitle" testID="home-greeting">
        Hi, {user?.firstName ?? 'there'}
      </AppText>
    </View>
  );
}
