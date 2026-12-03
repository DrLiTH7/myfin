import React, { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { component, spacing, typography } from '@/src/theme/theme';

const field = component.field;

export const fieldSurface = {
  backgroundColor: field.background,
  borderColor: field.border,
  borderWidth: field.borderWidth,
  borderRadius: field.radius,
  minHeight: field.minHeight,
  paddingHorizontal: field.paddingHorizontal,
  paddingVertical: spacing.sm,
};

interface TextFieldProps extends TextInputProps {
  currency?: 'hero' | 'compact';
}

export function TextField({ currency, style, onFocus, onBlur, ...props }: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      placeholderTextColor={field.placeholderColor}
      {...props}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[
        styles.input,
        currency === 'hero' && styles.hero,
        currency === 'compact' && styles.compact,
        props.editable === false && styles.disabled,
        style,
        focused && styles.focus,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: { ...fieldSurface, ...typography.body, color: field.textColor },
  hero: {
    ...typography.currencyHero,
    color: component.currencyInput.foreground,
    borderRadius: component.currencyInput.hero.radius,
    padding: component.currencyInput.hero.padding,
    paddingHorizontal: component.currencyInput.hero.padding,
    paddingVertical: component.currencyInput.hero.padding,
  },
  compact: {
    ...typography.currencyCompact,
    color: component.currencyInput.foreground,
  },
  disabled: { backgroundColor: field.disabledBg },
  focus: { borderColor: field.focusBorder, borderWidth: field.focusBorderWidth },
});
