import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';

interface Props {
  /** Diameter in points. */
  size?: number;
  /** When given, shows the person's initials instead of the silhouette. */
  name?: string;
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('');

/**
 * The profile picture. With a name it shows the person's initials on a soft
 * brand-red tint; without one it falls back to the classic grey
 * head-and-shoulders silhouette.
 */
export function Avatar({ size = 44, name }: Props) {
  const { colors } = useTheme();
  const initials = name ? initialsOf(name) : '';
  const circle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (initials) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Profile picture, ${name}`}
        style={[styles.center, circle, { backgroundColor: colors.primaryTint }]}
      >
        <Text
          style={{
            color: colors.primaryText,
            fontSize: Math.round(size * 0.38),
            fontWeight: '600',
          }}
        >
          {initials}
        </Text>
      </View>
    );
  }

  const head = size * 0.38;
  const body = size * 0.78;
  const fill = { backgroundColor: colors.textMuted, opacity: 0.45 };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Profile picture"
      style={[styles.clip, circle, { backgroundColor: colors.surfaceAlt }]}
    >
      <View
        style={[
          styles.part,
          fill,
          {
            width: head,
            height: head,
            borderRadius: head / 2,
            top: size * 0.18,
            left: (size - head) / 2,
          },
        ]}
      />
      <View
        style={[
          styles.part,
          fill,
          {
            width: body,
            height: body,
            borderRadius: body / 2,
            top: size * 0.62,
            left: (size - body) / 2,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  part: { position: 'absolute' },
});
