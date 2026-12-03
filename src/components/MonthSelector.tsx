import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { colors, component, iconTarget, typography } from '@/src/theme/theme';
import { formatarMesExtenso } from '@/src/utils/formatters';

const month = component.monthSelector;

interface MonthSelectorProps {
  mes: string;
  onAnterior: () => void;
  onProximo: () => void;
}

export function MonthSelector({ mes, onAnterior, onProximo }: MonthSelectorProps) {
  return (
    <View style={styles.container}>
      <FocusableTouchable
        onPress={onAnterior}
        style={styles.arrowBtn}
        accessibilityRole="button"
        accessibilityLabel="Mês anterior"
      >
        <Ionicons name="chevron-back" size={month.arrowSize} color={colors.text} />
      </FocusableTouchable>
      <Text style={styles.label}>{formatarMesExtenso(mes)}</Text>
      <FocusableTouchable
        onPress={onProximo}
        style={styles.arrowBtn}
        accessibilityRole="button"
        accessibilityLabel="Próximo mês"
      >
        <Ionicons name="chevron-forward" size={month.arrowSize} color={colors.text} />
      </FocusableTouchable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: month.background,
    borderRadius: month.radius,
    minHeight: month.minHeight,
    borderWidth: 1,
    borderColor: month.border,
  },
  arrowBtn: {
    ...iconTarget,
  },
  label: {
    ...typography.bodyMedium,
    flex: 1,
    textAlign: 'center',
    color: colors.text,
  },
});
