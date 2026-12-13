import React, { useEffect, useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  enterUp,
  fadeOut,
  MIN_TOUCH,
  timing,
  typography,
  useTheme,
} from '@/theme';
import { AppText } from './AppText';
import { Icon, IconName } from './Icon';
import { IconButton } from './IconButton';

interface Props extends TextInputProps {
  ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
  label: string;
  error?: string;
  icon?: IconName;
  /** Shows an eye toggle and hides the text by default. */
  password?: boolean;
}

const FIELD_HEIGHT = 60;

/**
 * Input with a floating label: the label sits inside the field and glides
 * up when it's focused or filled. The border eases to the ink colour on
 * focus and to red on error. Driven by react-hook-form's <Controller>.
 */
export function TextField({
  ref,
  label,
  error,
  icon,
  password = false,
  style,
  multiline,
  ...inputProps
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(password);
  const filled = (inputProps.value ?? '').length > 0;

  const float = useSharedValue(filled || focused ? 1 : 0);
  const focus = useSharedValue(0);

  useEffect(() => {
    float.value = withTiming(focused || filled ? 1 : 0, timing());
  }, [focused, filled, float]);
  useEffect(() => {
    focus.value = withTiming(focused ? 1 : 0, timing());
  }, [focused, focus]);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: error
      ? colors.danger
      : interpolateColor(focus.value, [0, 1], ['transparent', colors.text]),
    backgroundColor: interpolateColor(
      focus.value,
      [0, 1],
      [colors.surfaceAlt, colors.surface],
    ),
  }));

  const labelStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(float.value, [0, 1], [0, -11]) },
      { scale: interpolate(float.value, [0, 1], [1, 0.8125]) },
    ],
  }));

  return (
    <View style={{ gap: spacing.xs }}>
      <Animated.View
        style={[
          styles.inputRow,
          {
            borderRadius: radius.md,
            paddingLeft: spacing.lg,
            gap: spacing.md,
            minHeight: multiline ? 120 : FIELD_HEIGHT,
            alignItems: multiline ? 'flex-start' : 'center',
          },
          borderStyle,
        ]}
      >
        {icon && (
          <View style={multiline ? { paddingTop: spacing.xl } : undefined}>
            <Icon
              name={icon}
              color={focused ? 'text' : 'textMuted'}
              size={18}
            />
          </View>
        )}
        <View style={styles.flex}>
          <Animated.Text
            numberOfLines={1}
            pointerEvents="none"
            style={[
              styles.label,
              typography.body,
              {
                color: error ? colors.danger : colors.textMuted,
                top: multiline ? spacing.lg + 2 : FIELD_HEIGHT / 2 - 12,
              },
              labelStyle,
            ]}
          >
            {label}
          </Animated.Text>
          <TextInput
            ref={ref}
            accessibilityLabel={label}
            placeholderTextColor={focused ? colors.textMuted : 'transparent'}
            secureTextEntry={hidden}
            autoCapitalize="none"
            selectionColor={colors.primaryText}
            cursorColor={colors.primaryText}
            multiline={multiline}
            {...inputProps}
            onFocus={e => {
              setFocused(true);
              inputProps.onFocus?.(e);
            }}
            onBlur={e => {
              setFocused(false);
              inputProps.onBlur?.(e);
            }}
            style={[
              styles.input,
              typography.body,
              {
                color: colors.text,
                paddingRight: spacing.lg,
                paddingTop: multiline ? spacing.xl + spacing.sm : 22,
              },
              style,
            ]}
          />
        </View>
        {password && (
          <IconButton
            icon={hidden ? 'eye' : 'eye-off'}
            color="textMuted"
            size={18}
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(h => !h)}
          />
        )}
      </Animated.View>
      {error ? (
        <Animated.View entering={enterUp()} exiting={fadeOut()}>
          <AppText
            variant="caption"
            color="danger"
            accessibilityLiveRegion="polite"
            style={{ paddingHorizontal: spacing.xs }}
          >
            {error}
          </AppText>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    borderWidth: 1.5,
    minHeight: MIN_TOUCH,
  },
  flex: { flex: 1, alignSelf: 'stretch' },
  label: { position: 'absolute', left: 0, transformOrigin: 'left center' },
  input: { flex: 1, paddingBottom: 8 },
});
