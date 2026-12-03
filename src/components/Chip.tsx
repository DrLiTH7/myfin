import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { colors, component, icon, spacing, typography } from '@/src/theme/theme';

const chip = component.chip;

interface ChipProps {
  label: string;
  selected?: boolean;
  colorDot?: string;
  iconColor?: string;
  disabled?: boolean;
  icone?: React.ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
}

export function Chip({ label, selected = false, colorDot, iconColor, icone, disabled, onPress }: ChipProps) {
  return (
    <FocusableTouchable
      style={styles.target}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.chip, selected && styles.chipSelected, disabled && styles.disabled]}>
        {colorDot ? <View style={[styles.dot, { backgroundColor: colorDot }]} /> : null}
        {icone ? (
          <Ionicons
            name={icone}
            size={icon.small}
            color={iconColor ?? (selected ? colors.primary : colors.textSecondary)}
          />
        ) : null}
        <Text style={[styles.label, selected && styles.labelSelected, disabled && styles.labelDisabled]}>
          {label}
        </Text>
      </View>
    </FocusableTouchable>
  );
}

const styles = StyleSheet.create({
  target: {
    minHeight: chip.touchMin,
    minWidth: chip.touchMin,
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: chip.paddingHorizontal,
    minHeight: chip.visualMinHeight,
    gap: chip.gap,
    paddingVertical: spacing.sm,
    borderRadius: chip.radius,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.control,
  },
  disabled: { backgroundColor: chip.disabled.background },
  chipSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  dot: {
    width: chip.markerSize,
    height: chip.markerSize,
    borderRadius: chip.radius,
  },
  label: {
    ...typography.label,
    color: chip.normal.foreground,
  },
  labelDisabled: { color: chip.disabled.foreground },
  labelSelected: {
    color: colors.primary,
  },
});
