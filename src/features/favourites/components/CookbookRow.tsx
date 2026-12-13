import React, { memo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useAppSelector } from '@/app/hooks';
import { AppText, Icon, IconButton, PressableScale } from '@/components/ui';
import type { MealSummary } from '@/features/meals/types';
import { thumbnail } from '@/features/meals/utils/mappers';
import { selectNoteById } from '@/features/notes/notesSlice';
import { photoUri } from '@/features/notes/services/photoFiles';
import { useTheme } from '@/theme';

interface Props {
  meal: MealSummary;
  onPress: (mealId: string) => void;
  /** Shows a remove button (used by the Saved list). */
  onRemove?: (mealId: string) => void;
  /** testID prefix, e.g. "favourite" gives favourite-row-<id>. */
  testPrefix: string;
}

/**
 * One recipe in the cookbook. If the user has a note or photos for it, the
 * note's first line shows under the title and their newest photo replaces
 * the stock image.
 */
function CookbookRowBase({ meal, onPress, onRemove, testPrefix }: Props) {
  const { colors, spacing, radius, shadows } = useTheme();
  const note = useAppSelector(s => selectNoteById(s, meal.id));
  const ownPhoto = note?.photos[note.photos.length - 1];
  const subtitle = [meal.category, meal.area].filter(Boolean).join(' · ');

  return (
    <PressableScale
      testID={`${testPrefix}-row-${meal.id}`}
      onPress={() => onPress(meal.id)}
      pressedScale={0.98}
      accessibilityRole="button"
      accessibilityLabel={meal.name}
      accessibilityHint="Opens the recipe"
      style={[
        styles.row,
        {
          padding: spacing.sm,
          paddingRight: onRemove ? 0 : spacing.lg,
          gap: spacing.lg,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
        },
        shadows.sm,
      ]}
    >
      <View>
        <Image
          source={{
            uri: ownPhoto ? photoUri(ownPhoto) : thumbnail(meal.thumb, 'small'),
          }}
          style={[
            styles.thumb,
            { borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
          ]}
          accessibilityIgnoresInvertColors
        />
        {note && note.photos.length > 0 ? (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: colors.primary,
                borderColor: colors.surface,
                paddingHorizontal: spacing.xs,
                gap: 2,
              },
            ]}
            accessibilityLabel={`${note.photos.length} of your photos`}
          >
            <Icon name="camera" size={10} rawColor={colors.onPrimary} />
            <AppText style={[styles.badgeText, { color: colors.onPrimary }]}>
              {note.photos.length}
            </AppText>
          </View>
        ) : null}
      </View>
      <View style={[styles.text, { gap: spacing.xxs }]}>
        <AppText variant="subtitle" numberOfLines={2}>
          {meal.name}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
        {note?.text ? (
          <View style={[styles.noteRow, { gap: spacing.xs }]}>
            <Icon name="edit-3" size={12} color="primaryText" />
            <AppText
              variant="caption"
              color="textSecondary"
              numberOfLines={1}
              style={styles.text}
            >
              {note.text}
            </AppText>
          </View>
        ) : null}
      </View>
      {onRemove ? (
        <IconButton
          testID={`${testPrefix}-remove-${meal.id}`}
          icon="trash-2"
          color="textMuted"
          accessibilityLabel={`Remove ${meal.name} from favourites`}
          onPress={() => onRemove(meal.id)}
        />
      ) : null}
    </PressableScale>
  );
}

export const CookbookRow = memo(CookbookRowBase);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 80, height: 80 },
  text: { flex: 1 },
  noteRow: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    height: 22,
    minWidth: 22,
    borderRadius: 11,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
});
