import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { MIN_TOUCH, typography, useTheme } from '@/theme';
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

/**
 * Labelled input with an inline validation message. Designed to be driven
 * by react-hook-form's <Controller> (value / onChangeText / onBlur / error).
 */
export function TextField({
  ref,
  label,
  error,
  icon,
  password = false,
  style,
  ...inputProps
}: Props) {
  const { colors, spacing, radius } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(password);

  const borderColor = error
    ? colors.danger
    : focused
    ? colors.text
    : 'transparent';

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="label" color="textSecondary">
        {label}
      </AppText>
      <View
        style={[
          styles.inputRow,
          {
            borderColor,
            backgroundColor: focused ? colors.surface : colors.surfaceAlt,
            borderRadius: radius.md,
            paddingLeft: spacing.md,
            gap: spacing.sm,
          },
        ]}
      >
        {icon && <Icon name={icon} color="textMuted" size={18} />}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          autoCapitalize="none"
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
            { color: colors.text, paddingRight: spacing.md },
            style,
          ]}
        />
        {password && (
          <IconButton
            icon={hidden ? 'eye' : 'eye-off'}
            color="textMuted"
            size={18}
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(h => !h)}
          />
        )}
      </View>
      {error ? (
        <AppText
          variant="caption"
          color="danger"
          accessibilityLiveRegion="polite"
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: MIN_TOUCH,
  },
  input: { flex: 1, paddingVertical: 10 },
});
