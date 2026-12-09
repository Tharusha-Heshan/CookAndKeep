import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Icon, IconButton } from '@/components/ui';
import { thumbnail } from '@/features/meals/utils/mappers';
import { photoUri } from '@/features/notes/services/photoFiles';
import { useTheme } from '@/theme';
import type { Favourite } from '../types';

interface Props {
  favourite: Favourite;
  onPress: (mealId: string) => void;
  onRemove: (favourite: Favourite) => void;
}

function FavouriteRowBase({ favourite, onPress, onRemove }: Props) {
  const { colors, spacing, radius } = useTheme();
  const subtitle = [favourite.category, favourite.area]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      testID={`favourite-row-${favourite.id}`}
      onPress={() => onPress(favourite.id)}
      accessibilityRole="button"
      accessibilityLabel={favourite.name}
      accessibilityHint="Opens the recipe"
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.sm,
          gap: spacing.md,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View>
        {/* The user's own photo replaces the stock image when there is one. */}
        <Image
          source={{
            uri: favourite.photoFile
              ? photoUri(favourite.photoFile)
              : thumbnail(favourite.thumb, 'small'),
          }}
          style={[
            styles.thumb,
            { borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
          ]}
          accessibilityIgnoresInvertColors
        />
        {favourite.photoFile ? (
          <View
            style={[
              styles.badge,
              { backgroundColor: colors.primary, borderColor: colors.surface },
            ]}
          >
            <Icon name="camera" size={12} rawColor={colors.onPrimary} />
          </View>
        ) : null}
      </View>
      <View style={[styles.text, { gap: spacing.xxs }]}>
        <AppText variant="label" numberOfLines={2}>
          {favourite.name}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
        {favourite.note ? (
          <View style={[styles.noteRow, { gap: spacing.xs }]}>
            <Icon name="edit-3" size={12} color="primary" />
            <AppText
              variant="caption"
              color="textMuted"
              numberOfLines={1}
              style={styles.text}
            >
              {favourite.note}
            </AppText>
          </View>
        ) : null}
      </View>
      <IconButton
        testID={`favourite-remove-${favourite.id}`}
        icon="trash-2"
        color="danger"
        accessibilityLabel={`Remove ${favourite.name} from favourites`}
        onPress={() => onRemove(favourite)}
      />
    </Pressable>
  );
}

export const FavouriteRow = memo(FavouriteRowBase);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 72, height: 72 },
  text: { flex: 1 },
  noteRow: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
