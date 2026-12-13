import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

interface Props {
  title: string;
  /** Quiet line under the title, e.g. a count. */
  caption?: string;
  /** Rendered on the right of the title row. */
  right?: React.ReactNode;
  testID?: string;
}

/**
 * Large serif title at the top of a tab screen. Replaces the navigation
 * header on the main tabs, so the title sits on the page itself.
 */
export function PageHeader({ title, caption, right, testID }: Props) {
  const { spacing } = useTheme();
  const { top } = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.row,
        {
          paddingTop: top + spacing.lg,
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.md,
          gap: spacing.md,
        },
      ]}
    >
      <View style={styles.text}>
        <AppText variant="display" accessibilityRole="header" testID={testID}>
          {title}
        </AppText>
        {caption ? (
          <AppText color="textMuted" style={{ marginTop: spacing.xxs }}>
            {caption}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  text: { flex: 1 },
});
