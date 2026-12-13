import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { AppText, Icon, IconName } from '@/components/ui';
import { MIN_TOUCH, palettes, useTheme } from '@/theme';

interface Props {
  icon: IconName;
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  testID?: string;
}

/** A labelled switch row that meets the minimum touch height. */
export function SettingRow({
  icon,
  title,
  description,
  value,
  onValueChange,
  testID,
}: Props) {
  const { colors, spacing } = useTheme();

  return (
    <View
      style={[styles.row, { gap: spacing.md, paddingVertical: spacing.sm }]}
    >
      <Icon name={icon} color="textSecondary" />
      <View style={styles.text}>
        <AppText>{title}</AppText>
        {description ? (
          <AppText variant="caption" color="textMuted">
            {description}
          </AppText>
        ) : null}
      </View>
      <Switch
        testID={testID}
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={title}
        trackColor={{ true: colors.primary, false: colors.textMuted }}
        thumbColor={palettes.light.surface}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH },
  text: { flex: 1 },
});
