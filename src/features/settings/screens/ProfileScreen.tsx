import React, { useState } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { selectFavouritesList } from '@/features/favourites/favouritesSlice';
import { AppText, Button, Icon, Screen } from '@/components/ui';
import { selectUser } from '@/features/auth/authSlice';
import { signOut } from '@/features/auth/authThunks';
import { useTheme } from '@/theme';
import { SettingRow } from '../components/SettingRow';
import { useResolvedScheme } from '../hooks/useResolvedScheme';
import { selectThemeMode, themeModeChanged } from '../settingsSlice';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const { colors, spacing, radius } = useTheme();
  const [signingOut, setSigningOut] = useState(false);
  const themeMode = useAppSelector(selectThemeMode);
  const scheme = useResolvedScheme();
  const favourites = useAppSelector(selectFavouritesList);
  const stats = [
    { icon: 'heart', label: 'Saved', value: favourites.length },
    {
      icon: 'edit-3',
      label: 'Notes',
      value: favourites.filter(f => f.note).length,
    },
    {
      icon: 'camera',
      label: 'Photos',
      value: favourites.filter(f => f.photoFile).length,
    },
  ] as const;

  const cardStyle = {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  };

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

      <View style={[styles.stats, cardStyle]}>
        {stats.map(s => (
          <View
            key={s.label}
            style={[styles.stat, { gap: spacing.xxs }]}
            accessible
            accessibilityLabel={`${s.value} ${s.label}`}
          >
            <Icon name={s.icon} color="primary" />
            <AppText variant="title">{s.value}</AppText>
            <AppText variant="caption" color="textMuted">
              {s.label}
            </AppText>
          </View>
        ))}
      </View>

      <View style={[cardStyle, { gap: spacing.xs }]}>
        <AppText variant="subtitle" accessibilityRole="header">
          Appearance
        </AppText>
        <SettingRow
          testID="dark-mode-switch"
          icon={scheme === 'dark' ? 'moon' : 'sun'}
          title="Dark mode"
          description="Saved on this device"
          value={scheme === 'dark'}
          onValueChange={on =>
            dispatch(themeModeChanged(on ? 'dark' : 'light'))
          }
        />
        <SettingRow
          icon="smartphone"
          title="Match device setting"
          description="Follow your phone's light/dark mode"
          value={themeMode === 'system'}
          onValueChange={on =>
            dispatch(themeModeChanged(on ? 'system' : scheme))
          }
        />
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
  stats: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center', minWidth: 72 },
});
