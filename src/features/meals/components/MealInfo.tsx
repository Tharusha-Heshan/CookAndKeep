import React from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { AppText, Button, Icon, IconName } from '@/components/ui';
import { useTheme } from '@/theme';
import type { MealDetail } from '../types';

const openLink = (url: string) =>
  Linking.openURL(url).catch(() =>
    Alert.alert('Could not open link', 'No app on this device can open it.'),
  );

function Pill({ icon, label }: { icon: IconName; label: string }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.pill,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
          gap: spacing.xs,
        },
      ]}
    >
      <Icon name={icon} size={14} color="textMuted" />
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </View>
  );
}

interface MealInfoProps {
  meal: MealDetail;
  /** Rendered between the title block and the ingredients. */
  afterHeader?: React.ReactNode;
}

/** Title, tags, ingredients, method and links of a recipe. */
export function MealInfo({ meal, afterHeader }: MealInfoProps) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View style={{ gap: spacing.xl }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="display" testID="details-title">
          {meal.name}
        </AppText>
        <View style={[styles.wrap, { gap: spacing.sm }]}>
          {meal.category ? <Pill icon="tag" label={meal.category} /> : null}
          {meal.area ? <Pill icon="map-pin" label={meal.area} /> : null}
          {meal.tags.map(t => (
            <Pill key={t} icon="hash" label={t} />
          ))}
        </View>
      </View>

      {afterHeader}

      <Section title={`Ingredients (${meal.ingredients.length})`}>
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            padding: spacing.lg,
            gap: spacing.sm,
          }}
        >
          {meal.ingredients.map((ing, i) => (
            <View
              key={`${ing.name}-${i}`}
              style={[styles.row, { gap: spacing.md }]}
            >
              <View
                style={[styles.bullet, { backgroundColor: colors.accent }]}
              />
              <AppText style={styles.flex}>{ing.name}</AppText>
              <AppText color="textMuted" style={styles.measure}>
                {ing.measure}
              </AppText>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Method">
        {meal.instructions.map((step, i) => (
          <View key={i} style={[styles.rowTop, { gap: spacing.md }]}>
            <View
              style={[
                styles.stepNumber,
                { backgroundColor: colors.primary, borderRadius: radius.pill },
              ]}
            >
              <AppText variant="label" style={{ color: colors.onPrimary }}>
                {i + 1}
              </AppText>
            </View>
            <AppText style={styles.flex}>{step}</AppText>
          </View>
        ))}
      </Section>

      {meal.youtubeUrl || meal.sourceUrl ? (
        <View style={{ gap: spacing.sm }}>
          {meal.youtubeUrl ? (
            <Button
              title="Watch on YouTube"
              icon="youtube"
              variant="secondary"
              onPress={() => openLink(meal.youtubeUrl as string)}
            />
          ) : null}
          {meal.sourceUrl ? (
            <Button
              title="Original recipe"
              icon="external-link"
              variant="ghost"
              onPress={() => openLink(meal.sourceUrl as string)}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  pill: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start' },
  bullet: { width: 8, height: 8, borderRadius: 4 },
  measure: { maxWidth: '45%', textAlign: 'right' },
  stepNumber: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
