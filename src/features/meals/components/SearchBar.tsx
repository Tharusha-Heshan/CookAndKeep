import React, { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Icon, IconButton } from '@/components/ui';
import {
  fadeIn,
  fadeOut,
  MIN_TOUCH,
  timing,
  typography,
  useTheme,
} from '@/theme';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  onFocusChange?: (focused: boolean) => void;
  onSubmit?: () => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  onFocusChange,
  onSubmit,
  placeholder = 'Search recipes',
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const [focused, setFocused] = useState(false);
  const focus = useSharedValue(0);

  useEffect(() => {
    focus.value = withTiming(focused ? 1 : 0, timing());
  }, [focused, focus]);

  const frame = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focus.value,
      [0, 1],
      ['transparent', colors.text],
    ),
    backgroundColor: interpolateColor(
      focus.value,
      [0, 1],
      [colors.surfaceAlt, colors.surface],
    ),
  }));

  const setFocus = (f: boolean) => {
    setFocused(f);
    onFocusChange?.(f);
  };

  return (
    <Animated.View
      style={[
        styles.row,
        {
          borderRadius: radius.md,
          paddingLeft: spacing.lg,
          gap: spacing.sm,
        },
        frame,
      ]}
    >
      <Icon name="search" size={18} color={focused ? 'text' : 'textMuted'} />
      <TextInput
        testID="search-input"
        accessibilityLabel="Search recipes"
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        autoCorrect={false}
        selectionColor={colors.primaryText}
        cursorColor={colors.primaryText}
        style={[styles.input, typography.body, { color: colors.text }]}
      />
      {value.length > 0 ? (
        <Animated.View entering={fadeIn()} exiting={fadeOut()}>
          <IconButton
            icon="x"
            size={18}
            color="textMuted"
            accessibilityLabel="Clear search"
            onPress={() => onChangeText('')}
          />
        </Animated.View>
      ) : (
        <View style={{ width: spacing.lg }} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH + 4,
    borderWidth: 1.5,
  },
  input: { flex: 1, paddingVertical: 10 },
});
