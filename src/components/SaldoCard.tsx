import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { cardSurface, colors, component, spacing, typography } from '@/src/theme/theme';
import { formatBRL } from '@/src/utils/formatters';

interface SaldoCardProps {
  saldoLivre: number;
  totalPago: number;
  totalPendente: number;
}

export function SaldoCard({ saldoLivre, totalPago, totalPendente }: SaldoCardProps) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 330 || fontScale >= 1.4;
  const balance = component.balanceCard;
  const valueColor = saldoLivre === 0 ? balance.zeroColor : saldoLivre > 0 ? balance.positiveColor : balance.negativeColor;

  return (
    <View style={styles.card}>
      <Text style={styles.titulo}>Saldo Realmente Livre</Text>
      <Text style={[styles.valor, { color: valueColor }]}>
        {formatBRL(saldoLivre)}
      </Text>
      <View style={[styles.rodape, stacked && styles.rodapeStacked]}>
        <View style={stacked ? undefined : styles.rodapeItem}>
          <Text style={styles.rodapeLabel}>Já Pago</Text>
          <Text style={[styles.rodapeValor, { color: colors.success }]}>
            {formatBRL(totalPago)}
          </Text>
        </View>
        <View style={[styles.divisor, stacked && styles.divisorStacked]} />
        <View style={stacked ? undefined : styles.rodapeItem}>
          <Text style={styles.rodapeLabel}>Pendente</Text>
          <Text style={[styles.rodapeValor, { color: colors.warning }]}>
            {formatBRL(totalPendente)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardSurface,
    borderRadius: component.balanceCard.radius,
    padding: component.balanceCard.padding,
  },
  titulo: {
    ...typography.label,
    color: colors.textMuted,
  },
  valor: {
    ...typography.hero,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  rodapeStacked: { flexDirection: 'column', alignItems: 'stretch', gap: spacing.sm },
  rodapeItem: {
    flex: 1,
  },
  rodapeLabel: {
    ...typography.label,
    color: colors.textMuted,
  },
  rodapeValor: {
    ...typography.transactionValue,
    marginTop: 2,
  },
  divisorStacked: { width: '100%', height: 1, marginHorizontal: 0 },
  divisor: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
});
