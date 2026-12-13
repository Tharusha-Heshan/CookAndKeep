import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  AppText,
  Avatar,
  Button,
  Logo,
  PageHeader,
  TopBar,
  useScrollY,
} from '@/components/ui';
import { selectUser } from '@/features/auth/authSlice';
import { signOut } from '@/features/auth/authThunks';
import { selectFavouritesList } from '@/features/favourites/favouritesSlice';
import { selectNotesStats } from '@/features/notes/notesSlice';
import { enterUp, useTheme } from '@/theme';
import { SettingRow } from '../components/SettingRow';
import { useResolvedScheme } from '../hooks/useResolvedScheme';
import { selectThemeMode, themeModeChanged } from '../settingsSlice';

/** Counts up from 0 the first time it shows (a small, satisfying beat). */
function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (value === 0) {
      setShown(0);
      return;
    }
    let frame = 0;
    const start = Date.now();
    const duration = 600;
    const tick = () => {
      const t = Math.min((Date.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(value * eased));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <AppText variant="display" style={styles.figure}>
      {shown}
    </AppText>
  );
}

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const { colors, spacing, radius, shadows } = useTheme();
  const [signingOut, setSigningOut] = useState(false);
  const themeMode = useAppSelector(selectThemeMode);
  const scheme = useResolvedScheme();
  const favourites = useAppSelector(selectFavouritesList);
  const noteStats = useAppSelector(selectNotesStats);
  const { scrollY, onScroll } = useScrollY();
  const fullName = user ? `${user.firstName} ${user.lastName}` : '';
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

  const card = [
    {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.xl,
    },
    shadows.sm,
  ];

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: spacing.xxxl }}
      >
        <PageHeader title="Profile" scrollY={scrollY} />
        <View
          style={[
            styles.content,
            { paddingHorizontal: spacing.lg, gap: spacing.lg },
          ]}
        >
          {/* ---------- Who ---------- */}
          <Animated.View
            entering={enterUp(0)}
            style={[card, styles.row, { gap: spacing.lg }]}
          >
            <Avatar size={72} name={fullName || undefined} />
            <View style={styles.flex}>
              <AppText variant="title" testID="profile-name" numberOfLines={1}>
                {fullName}
              </AppText>
              <AppText color="textSecondary">@{user?.username}</AppText>
              <AppText variant="caption" color="textMuted" numberOfLines={1}>
                {user?.email}
              </AppText>
            </View>
          </Animated.View>

          {/* ---------- Numbers (values larger than their labels) ---------- */}
          <Animated.View
            entering={enterUp(1)}
            style={[styles.row, { gap: spacing.sm }]}
          >
            {stats.map(s => (
              <View
                key={s.label}
                style={[
                  styles.stat,
                  {
                    backgroundColor: colors.surface,
                    borderRadius: radius.lg,
                    paddingVertical: spacing.lg,
                  },
                  shadows.sm,
                ]}
                accessible
                accessibilityLabel={`${s.value} ${s.label}`}
              >
                <CountUp value={s.value} />
                <AppText variant="caption" color="textSecondary">
                  {s.label}
                </AppText>
              </View>
            ))}
          </Animated.View>

          {/* ---------- Appearance ---------- */}
          <Animated.View entering={enterUp(2)} style={card}>
            <AppText
              variant="caption"
              color="textMuted"
              accessibilityRole="header"
              style={{ marginBottom: spacing.xs }}
            >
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
            <View
              style={[styles.hairline, { backgroundColor: colors.border }]}
            />
            <SettingRow
              icon="smartphone"
              title="Match device setting"
              description="Follow your phone's light or dark mode"
              value={themeMode === 'system'}
              onValueChange={on =>
                dispatch(themeModeChanged(on ? 'system' : scheme))
              }
            />
          </Animated.View>

          <Animated.View
            entering={enterUp(3)}
            style={{ marginTop: spacing.sm }}
          >
            <Button
              testID="logout-button"
              title="Log out"
              icon="log-out"
              variant="danger"
              loading={signingOut}
              onPress={confirmLogout}
            />
          </Animated.View>

          {/* Static opacity lives on the inner view: the entrance animates the outer one's. */}
          <Animated.View
            entering={enterUp(4)}
            style={{ marginTop: spacing.xl }}
          >
            <View style={[styles.footer, { gap: spacing.sm }]}>
              <Logo variant="mark" width={40} />
              <AppText variant="caption" color="textMuted">
                Cook & Keep · cook it, keep it
              </AppText>
            </View>
          </Animated.View>
        </View>
      </Animated.ScrollView>
      <TopBar title="Profile" scrollY={scrollY} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center' },
  figure: { fontVariant: ['tabular-nums'] },
  // Starts under the label: icon (36) + gap (12).
  hairline: { height: StyleSheet.hairlineWidth, marginLeft: 48 },
  footer: { alignItems: 'center', opacity: 0.8 },
});
