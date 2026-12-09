import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText, IconButton } from '@/components/ui';
import { thumbnail } from '@/features/meals/utils/mappers';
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
      <Image
        source={{ uri: thumbnail(favourite.thumb, 'small') }}
        style={[
          styles.thumb,
          { borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
        ]}
        accessibilityIgnoresInvertColors
      />
      <View style={[styles.text, { gap: spacing.xxs }]}>
        <AppText variant="label" numberOfLines={2}>
          {favourite.name}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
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
});
