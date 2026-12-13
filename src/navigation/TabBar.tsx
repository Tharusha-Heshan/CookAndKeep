import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@react-native-vector-icons/feather';
import { AppText } from '@/components/ui';
import { fadeIn, fadeOut, smoothLayout, useTheme } from '@/theme';

type FeatherName = React.ComponentProps<typeof Feather>['name'];

const ICONS: Record<string, FeatherName> = {
  HomeTab: 'compass',
  FavouritesTab: 'heart',
  ProfileTab: 'user',
};

const layout = smoothLayout;

/**
 * Bottom bar where the active tab grows into a brand-red pill with its
 * label; the others shrink back to icons. Width changes ease via a
 * layout transition (no spring overshoot), so switching tabs is one
 * smooth motion.
 */
export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, spacing, radius, shadows } = useTheme();
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          paddingBottom: Math.max(bottom, spacing.sm),
          paddingTop: spacing.sm,
          paddingHorizontal: spacing.lg,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        shadows.md,
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Pressable
            key={route.key}
            testID={options.tabBarButtonTestID ?? `tab-${route.name}`}
            onPress={onPress}
            onLongPress={() =>
              navigation.emit({ type: 'tabLongPress', target: route.key })
            }
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.slot}
          >
            <Animated.View
              layout={layout}
              style={[
                styles.pill,
                {
                  gap: spacing.sm,
                  paddingHorizontal: focused ? spacing.lg : spacing.md,
                  borderRadius: radius.pill,
                  backgroundColor: focused ? colors.primary : 'transparent',
                },
              ]}
            >
              <Feather
                name={ICONS[route.name] ?? 'circle'}
                size={20}
                color={focused ? colors.onPrimary : colors.textMuted}
              />
              {focused ? (
                <Animated.View entering={fadeIn(80)} exiting={fadeOut()}>
                  <AppText variant="label" style={{ color: colors.onPrimary }}>
                    {label}
                  </AppText>
                </Animated.View>
              ) : null}
            </Animated.View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  slot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  pill: { flexDirection: 'row', alignItems: 'center', height: 44 },
});
