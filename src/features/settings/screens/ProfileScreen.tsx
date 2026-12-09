import React, { useState } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppText, Button, Icon, Screen } from '@/components/ui';
import { selectUser } from '@/features/auth/authSlice';
import { signOut } from '@/features/auth/authThunks';
import { useTheme } from '@/theme';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const { colors, spacing, radius } = useTheme();
  const [signingOut, setSigningOut] = useState(false);

  const confirmLogout = () =>
    Alert.alert('Log out?', 'You will need to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          await dispatch(signOut());
        },
      },
    ]);

  return (
    <Screen scroll edges={[]} contentStyle={{ gap: spacing.xl }}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            padding: spacing.xl,
            gap: spacing.sm,
          },
        ]}
      >
        {user?.image ? (
          <Image
            source={{ uri: user.image }}
            style={[styles.avatar, { backgroundColor: colors.surfaceAlt }]}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={[styles.avatar, { backgroundColor: colors.surfaceAlt }]}>
            <Icon name="user" size={36} color="textMuted" />
          </View>
        )}
        <AppText variant="title" testID="profile-name">
          {user ? `${user.firstName} ${user.lastName}` : ''}
        </AppText>
        <AppText color="textMuted">@{user?.username}</AppText>
        <View style={[styles.row, { gap: spacing.xs }]}>
          <Icon name="mail" size={16} color="textMuted" />
          <AppText variant="caption" color="textMuted">
            {user?.email}
          </AppText>
        </View>
      </View>

      <Button
        testID="logout-button"
        title="Log out"
        icon="log-out"
        variant="danger"
        loading={signingOut}
        onPress={confirmLogout}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center' },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
});
