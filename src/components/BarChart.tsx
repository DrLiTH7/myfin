import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { chartColors, colors, component, radius, spacing, typography } from '@/src/theme/theme';
import { ProjecaoMes } from '@/src/types/finance';
import { formatBRL, formatarMesCurto } from '@/src/utils/formatters';

interface BarChartProps {
  dados: ProjecaoMes[];
}

function formatarCompacto(valor: number): string {
  if (valor === 0) return '0';
  if (valor >= 1000) {
    return `${(valor / 1000).toFixed(1).replace('.', ',')}k`;
  }
  return String(Math.round(valor));
}

export function BarChart({ dados }: BarChartProps) {
  const maxTotal = Math.max(
    ...dados.map((d) => d.cartoes + d.fixas),
    1
  );
  const temEstimativa = dados.some((d) => d.fixasEstimadas);
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 365 || fontScale > 1.25;
  const alturaMaxima = component.chart.forecastHeight;
  const larguraBarra = 28;

  return (
    <View>
      <View style={styles.legendaRow}>
        <View style={styles.legendaItem}>
          <View style={[styles.dot, { backgroundColor: chartColors.cards }]} />
          <Text style={styles.legendaText}>Cartões</Text>
        </View>
        <View style={styles.legendaItem}>
          <View style={[styles.dot, styles.fixedDot]} />
          <Text style={styles.legendaText}>Contas Fixas</Text>
        </View>
      </View>

      <View style={styles.barsRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {dados.map((item) => {
          const total = item.cartoes + item.fixas;
          const alturaCartoes = (item.cartoes / maxTotal) * alturaMaxima;
          const alturaFixas = (item.fixas / maxTotal) * alturaMaxima;
          const yFixas = alturaMaxima - alturaCartoes - alturaFixas;
          const yCartoes = alturaMaxima - alturaCartoes;

          return (
            <View key={item.mes} style={styles.col}>
              <Text style={styles.valorTopo} numberOfLines={1}>
                {formatarCompacto(total)}
              </Text>
              <Svg width={larguraBarra} height={alturaMaxima}>
                <Rect
                  x={0}
                  y={0}
                  width={larguraBarra}
                  height={alturaMaxima}
                  rx={4}
                  fill={colors.surfaceMuted}
                  stroke={chartColors.grid}
                  strokeWidth={component.chart.gridWidth}
                />
                {alturaFixas > 0 ? (
                  <Rect
                    x={0}
                    y={yFixas}
                    width={larguraBarra}
                    height={alturaFixas}
                    fill={chartColors.fixedBills}
                    stroke={chartColors.lightSeriesOutline}
                    strokeWidth={Math.min(component.chart.gridWidth, alturaFixas)}
                  />
                ) : null}
                {alturaCartoes > 0 ? (
                  <Rect
                    x={0}
                    y={yCartoes}
                    width={larguraBarra}
                    height={alturaCartoes}
                    fill={chartColors.cards}
                  />
                ) : null}
              </Svg>
              <Text style={styles.mesLabel}>{formatarMesCurto(item.mes)}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.resumoLista}>
        {dados.map((item) => (
          <View key={`row-${item.mes}`} style={[styles.resumoLinha, compact && styles.resumoEmpilhado]}>
            <Text style={styles.resumoMes}>
              {formatarMesCurto(item.mes)}
              {item.fixasEstimadas ? '*' : ''}
            </Text>
            <Text style={styles.resumoDetalhe}>
              Cartões: {formatBRL(item.cartoes)} · Fixas: {formatBRL(item.fixas)}
            </Text>
            <Text style={styles.resumoTotal}>
              {formatBRL(item.cartoes + item.fixas)}
            </Text>
          </View>
        ))}
      </View>

      {temEstimativa ? (
        <Text style={styles.nota}>
          * Contas fixas dos meses futuros sem lançamentos são estimadas com base no mês selecionado.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  legendaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  legendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: component.chart.legendMarker,
    height: component.chart.legendMarker,
    borderRadius: radius.full,
    marginRight: spacing.xs,
  },
  fixedDot: {
    backgroundColor: chartColors.fixedBills,
    borderColor: chartColors.lightSeriesOutline,
    borderWidth: component.chart.gridWidth,
  },
  legendaText: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingVertical: spacing.sm,
  },
  col: {
    flex: 1,
    alignItems: 'center',
  },
  valorTopo: {
    ...typography.captionBold,
    color: colors.textMuted,
    marginBottom: 4,
  },
  mesLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginTop: 6,
  },
  resumoLista: {
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    gap: 6,
  },
  resumoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resumoEmpilhado: { flexDirection: 'column', alignItems: 'stretch' },
  resumoMes: {
    ...typography.captionBold,
    color: colors.text,
    minWidth: 54,
  },
  resumoDetalhe: {
    ...typography.caption,
    color: colors.textMuted,
    flex: 1,
  },
  resumoTotal: {
    ...typography.captionBold,
    fontVariant: typography.transactionValue.fontVariant,
    textAlign: 'right',
    color: colors.text,
  },
  nota: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
});
