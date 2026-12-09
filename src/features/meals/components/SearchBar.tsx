import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Icon, IconButton } from '@/components/ui';
import { MIN_TOUCH, typography, useTheme } from '@/theme';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search recipes',
}: Props) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.pill,
          paddingLeft: spacing.lg,
          gap: spacing.sm,
        },
      ]}
    >
      <Icon name="search" size={18} color="textMuted" />
      <TextInput
        testID="search-input"
        accessibilityLabel="Search recipes"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        autoCorrect={false}
        style={[styles.input, typography.body, { color: colors.text }]}
      />
      {value.length > 0 ? (
        <IconButton
          icon="x"
          size={18}
          color="textMuted"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
        />
      ) : (
        <View style={{ width: spacing.lg }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: MIN_TOUCH,
  },
  input: { flex: 1, paddingVertical: 10 },
});
