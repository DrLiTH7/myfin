import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { component, icon, spacing, stroke, typography } from '@/src/theme/theme';

type Variant = 'primary' | 'secondary' | 'complementary' | 'destructive';

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icone?: React.ComponentProps<typeof Ionicons>['name'];
  form?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  icone,
  form,
  disabled,
  style,
}: ActionButtonProps) {
  const [focused, setFocused] = useState(false);
  const button = component.button;
  const palette: { background: string; foreground: string; border?: string } = disabled ? button.disabled : button[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.button,
        { minHeight: form ? button.formMinHeight : button.minHeight },
        style,
        {
          backgroundColor: pressed && variant === 'primary' ? button.primary.pressed : palette.background,
          borderColor: focused ? button.focusBorder : (palette.border ?? palette.background),
          borderWidth: focused ? stroke.focus : stroke.default,
          opacity: pressed && variant !== 'primary' ? 0.8 : 1,
        },
        focused && styles.focus,
      ]}
    >
      {icone ? <Ionicons name={icone} size={icon.default} color={palette.foreground} /> : null}
      <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: component.button.radius,
    paddingHorizontal: component.button.paddingHorizontal,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  focus: {
    outlineStyle: 'solid',
    outlineWidth: stroke.focus,
    outlineOffset: stroke.focus,
    outlineColor: component.button.focusBorder,
  },
  label: {
    ...typography.button,
    flexShrink: 1,
    textAlign: 'center',
  },
});
