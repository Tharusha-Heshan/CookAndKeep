import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, Button, TextField } from '@/components/ui';
import { useTheme } from '@/theme';
import { NOTE_MAX_LENGTH, NoteFormValues, noteSchema } from '../schemas';

interface Props {
  initialNote?: string;
  onSave: (note: string) => void;
  onCancel: () => void;
}

/** Validated note form with a live character counter. */
export function NoteEditor({ initialNote = '', onSave, onCancel }: Props) {
  const { colors, spacing } = useTheme();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { note: initialNote },
  });
  const length = useWatch({ control, name: 'note' }).length;
  const over = length > NOTE_MAX_LENGTH;

  return (
    <View style={{ gap: spacing.sm }}>
      <Controller
        control={control}
        name="note"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            testID="note-input"
            label="Your note"
            placeholder="e.g. Used half the chilli – the kids loved it!"
            multiline
            autoCapitalize="sentences"
            autoFocus
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.note?.message}
            style={styles.multiline}
          />
        )}
      />
      <AppText
        variant="caption"
        style={[
          styles.counter,
          { color: over ? colors.danger : colors.textMuted },
        ]}
        accessibilityLabel={`${length} of ${NOTE_MAX_LENGTH} characters used`}
      >
        {length}/{NOTE_MAX_LENGTH}
      </AppText>
      <View style={[styles.actions, { gap: spacing.sm }]}>
        <Button
          title="Cancel"
          variant="ghost"
          onPress={onCancel}
          style={styles.flex}
        />
        <Button
          testID="note-save"
          title="Save note"
          icon="check"
          onPress={handleSubmit(v => onSave(v.note))}
          style={styles.flex}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  counter: { alignSelf: 'flex-end' },
  actions: { flexDirection: 'row' },
  flex: { flex: 1 },
});
