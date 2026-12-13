import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppText, Button, Icon, PageHeader } from '@/components/ui';
import { selectUser } from '@/features/auth/authSlice';
import { signOut } from '@/features/auth/authThunks';
import { selectFavouritesList } from '@/features/favourites/favouritesSlice';
import { selectNotesStats } from '@/features/notes/notesSlice';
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
  const noteStats = useAppSelector(selectNotesStats);
  const stats = [
    { label: 'Saved', value: favourites.length },
    { label: 'Notes', value: noteStats.notes },
    { label: 'Photos', value: noteStats.photos },
  ];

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
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
    >
      <PageHeader title="Profile" />
      <View style={[styles.content, { padding: spacing.lg, gap: spacing.xl }]}>
        {/* ---------- Who ---------- */}
        <View style={[styles.row, { gap: spacing.lg }]}>
          {user?.image ? (
            <Image
              source={{ uri: user.image }}
              style={[styles.avatar, { backgroundColor: colors.surfaceAlt }]}
              accessibilityIgnoresInvertColors
            />
          ) : (
            <View
              style={[styles.avatar, { backgroundColor: colors.surfaceAlt }]}
            >
              <Icon name="user" size={28} color="textMuted" />
            </View>
          )}
          <View style={styles.flex}>
            <AppText variant="title" testID="profile-name">
              {user ? `${user.firstName} ${user.lastName}` : ''}
            </AppText>
            <AppText color="textSecondary">@{user?.username}</AppText>
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {user?.email}
            </AppText>
          </View>
        </View>

        {/* ---------- Numbers ---------- */}
        <View
          style={[
            styles.stats,
            { backgroundColor: colors.surfaceAlt, borderRadius: radius.lg },
          ]}
        >
          {stats.map((s, i) => (
            <View
              key={s.label}
              style={[
                styles.stat,
                {
                  paddingVertical: spacing.lg,
                  borderLeftWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                  borderLeftColor: colors.border,
                },
              ]}
              accessible
              accessibilityLabel={`${s.value} ${s.label}`}
            >
              <AppText variant="display" style={styles.figure}>
                {s.value}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {s.label}
              </AppText>
            </View>
          ))}
        </View>

        {/* ---------- Appearance ---------- */}
        <View style={{ gap: spacing.xs }}>
          <AppText variant="title" accessibilityRole="header">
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
          <View style={[styles.hairline, { backgroundColor: colors.border }]} />
          <SettingRow
            icon="smartphone"
            title="Match device setting"
            description="Follow your phone's light or dark mode"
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
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: { flexDirection: 'row' },
  stat: { flex: 1, alignItems: 'center' },
  figure: { fontVariant: ['tabular-nums'] },
  // Starts under the label: icon (20) + gap (12).
  hairline: { height: StyleSheet.hairlineWidth, marginLeft: 32 },
});
