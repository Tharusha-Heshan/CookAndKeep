import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { AppText, Button, Icon } from '@/components/ui';
import { fonts, MIN_TOUCH, timing, useTheme } from '@/theme';
import type { Ingredient, MealDetail } from '../types';
import { splitStep } from '../utils/mappers';

const openLink = (url: string) =>
  Linking.openURL(url).catch(() =>
    Alert.alert('Could not open link', 'No app on this device can open it.'),
  );

/** Two-digit step numbers, like a printed recipe card. */
const stepNumber = (i: number) => String(i + 1).padStart(2, '0');

function SectionHeader({ title, meta }: { title: string; meta?: string }) {
  const { spacing } = useTheme();
  return (
    <View style={[styles.sectionHeader, { gap: spacing.md }]}>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      {meta ? (
        <AppText variant="caption" color="textMuted" style={styles.tabular}>
          {meta}
        </AppText>
      ) : null}
    </View>
  );
}

function IngredientRow({
  ingredient,
  checked,
  first,
  onToggle,
}: {
  ingredient: Ingredient;
  checked: boolean;
  first: boolean;
  onToggle: () => void;
}) {
  const { colors, spacing, radius } = useTheme();
  const ink = checked ? colors.textMuted : colors.text;
  const on = useSharedValue(checked ? 1 : 0);
  const bump = useSharedValue(1);

  useEffect(() => {
    on.value = withTiming(checked ? 1 : 0, timing());
    if (checked) {
      bump.value = 0.85;
      bump.value = withTiming(1, timing());
    }
  }, [checked, on, bump]);

  const box = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      on.value,
      [0, 1],
      ['transparent', colors.primary],
    ),
    borderColor: interpolateColor(
      on.value,
      [0, 1],
      [colors.textMuted, colors.primary],
    ),
    transform: [{ scale: bump.value }],
  }));

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={`${ingredient.measure} ${ingredient.name}`.trim()}
      style={({ pressed }) => [
        styles.ingredient,
        {
          gap: spacing.md,
          borderTopWidth: first ? 0 : StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          backgroundColor: pressed ? colors.primaryTint : 'transparent',
        },
      ]}
    >
      <Animated.View
        style={[styles.checkbox, { borderRadius: radius.sm - 2 }, box]}
      >
        {checked ? (
          <Animated.View
            entering={ZoomIn.duration(180).reduceMotion(ReduceMotion.System)}
          >
            <Icon name="check" size={14} rawColor={colors.onPrimary} />
          </Animated.View>
        ) : null}
      </Animated.View>
      <AppText style={[styles.flex, { color: ink }, checked && styles.struck]}>
        {ingredient.name}
      </AppText>
      <AppText
        color="textSecondary"
        style={[styles.measure, styles.tabular, checked && styles.struck]}
      >
        {ingredient.measure}
      </AppText>
    </Pressable>
  );
}

interface MealInfoProps {
  meal: MealDetail;
  /** Rendered after the method (the user's note and photo). */
  afterMethod?: React.ReactNode;
}

/**
 * The recipe guide: title, a tick-off ingredient list and numbered steps.
 * Ticks live only while the screen is open, so every cook starts fresh.
 */
export function MealInfo({ meal, afterMethod }: MealInfoProps) {
  const { colors, spacing } = useTheme();
  const [ticked, setTicked] = useState<ReadonlySet<number>>(new Set());
  const meta = [meal.category, meal.area].filter(Boolean).join(' · ');

  const toggle = (i: number) =>
    setTicked(prev => {
      const next = new Set(prev);
      if (next.has(i)) {
        next.delete(i);
      } else {
        next.add(i);
      }
      return next;
    });

  const total = meal.ingredients.length;
  const ingredientMeta =
    ticked.size > 0 ? `${ticked.size} of ${total} ready` : `${total} items`;

  return (
    <View style={{ gap: spacing.xxl }}>
      {/* ---------- Title ---------- */}
      <View style={{ gap: spacing.sm }}>
        <AppText variant="display" testID="details-title">
          {meal.name}
        </AppText>
        {meta ? <AppText color="textSecondary">{meta}</AppText> : null}
        {meal.tags.length > 0 ? (
          <View style={[styles.wrap, { gap: spacing.xs }]}>
            {meal.tags.map(t => (
              <View
                key={t}
                style={[
                  styles.tag,
                  {
                    backgroundColor: colors.primaryTint,
                    paddingHorizontal: spacing.md,
                  },
                ]}
              >
                <AppText variant="caption" color="primaryText">
                  {t}
                </AppText>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {/* ---------- Ingredients ---------- */}
      <View style={{ gap: spacing.xs }}>
        <SectionHeader title="Ingredients" meta={ingredientMeta} />
        <AppText variant="caption" color="textMuted">
          Tap an ingredient to tick it off
        </AppText>
        <View style={{ marginTop: spacing.sm }}>
          {meal.ingredients.map((ing, i) => (
            <IngredientRow
              key={`${ing.name}-${i}`}
              ingredient={ing}
              checked={ticked.has(i)}
              first={i === 0}
              onToggle={() => toggle(i)}
            />
          ))}
        </View>
      </View>

      {/* ---------- Method ---------- */}
      <View style={{ gap: spacing.xs }}>
        <SectionHeader
          title="Method"
          meta={`${meal.instructions.length} ${
            meal.instructions.length === 1 ? 'step' : 'steps'
          }`}
        />
        <View style={{ marginTop: spacing.sm }}>
          {meal.instructions.map((text, i) => {
            const step = splitStep(text);
            return (
              <View
                key={i}
                accessible
                accessibilityLabel={`Step ${i + 1}. ${
                  step.title ? `${step.title}. ` : ''
                }${step.body}`}
                style={[
                  styles.step,
                  {
                    gap: spacing.lg,
                    paddingVertical: spacing.lg,
                    borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                    borderTopColor: colors.border,
                  },
                ]}
              >
                <AppText
                  style={[styles.stepNumber, { color: colors.primaryText }]}
                >
                  {stepNumber(i)}
                </AppText>
                <View style={[styles.flex, { gap: spacing.xs }]}>
                  {step.title ? (
                    <AppText variant="subtitle">{step.title}</AppText>
                  ) : null}
                  <AppText color={step.title ? 'textSecondary' : 'text'}>
                    {step.body}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {afterMethod}

      {/* ---------- Links ---------- */}
      {meal.youtubeUrl || meal.sourceUrl ? (
        <View style={[styles.links, { gap: spacing.sm }]}>
          {meal.youtubeUrl ? (
            <Button
              title="Watch video"
              icon="youtube"
              variant="secondary"
              onPress={() => openLink(meal.youtubeUrl as string)}
              style={styles.flex}
            />
          ) : null}
          {meal.sourceUrl ? (
            <Button
              title="Source"
              icon="external-link"
              variant="ghost"
              onPress={() => openLink(meal.sourceUrl as string)}
              style={styles.flex}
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
  tag: {
    borderRadius: 999,
    paddingVertical: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  tabular: { fontVariant: ['tabular-nums'] },
  ingredient: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH + 4,
    paddingVertical: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  struck: { textDecorationLine: 'line-through' },
  measure: { maxWidth: '45%', textAlign: 'right' },
  step: { flexDirection: 'row', alignItems: 'flex-start' },
  stepNumber: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 26,
    minWidth: 32,
  },
  links: { flexDirection: 'row' },
});
