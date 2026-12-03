import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, component, iconTarget, radius, spacing, stroke, typography } from '@/src/theme/theme';

interface SwitchRowProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  hint?: string;
}

const control = component.switch;

export function SwitchRow({ label, value, onValueChange, hint }: SwitchRowProps) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [styles.row, focused && styles.focus, pressed && styles.pressed]}
    >
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View style={styles.target}>
        <View style={[styles.track, value && styles.trackOn]}>
          <View style={[styles.thumb, value && styles.thumbOn]} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: control.rowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderRadius: radius.sm,
  },
  copy: { flex: 1, paddingVertical: spacing.sm },
  label: { ...typography.bodyMedium, color: colors.text },
  hint: { ...typography.secondary, color: colors.textSecondary },
  target: iconTarget,
  track: {
    width: control.width,
    height: control.height,
    backgroundColor: control.inactiveTrack,
    borderColor: control.inactiveOutline,
    borderWidth: stroke.default,
    borderRadius: radius.full,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs - stroke.default,
  },
  trackOn: {
    backgroundColor: control.activeTrack,
    borderColor: control.activeTrack,
    alignItems: 'flex-end',
  },
  thumb: {
    width: control.thumbSize,
    height: control.thumbSize,
    borderRadius: radius.full,
    backgroundColor: control.thumb,
    borderColor: control.inactiveOutline,
    borderWidth: stroke.default,
  },
  thumbOn: { borderColor: control.activeTrack },
  focus: { outlineWidth: stroke.focus, outlineStyle: 'solid', outlineColor: component.field.focusBorder },
  pressed: { opacity: 0.8 },
});
