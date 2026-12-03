import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, component, radius, spacing, typography } from '@/src/theme/theme';
import { DespesaCategoria } from '@/src/types/finance';
import { formatBRL } from '@/src/utils/formatters';
import { somarValores } from '@/src/utils/money';

interface DonutChartProps {
  dados: DespesaCategoria[];
  size?: number;
  strokeWidth?: number;
}

const fullTurn = 2 * Math.PI;

function sectorPath(center: number, outer: number, inner: number, start: number, end: number) {
  const point = (radius: number, angle: number) =>
    `${center + radius * Math.sin(angle)} ${center - radius * Math.cos(angle)}`;
  const largeArc = end - start > Math.PI ? 1 : 0;

  return [
    `M ${point(outer, start)}`,
    `A ${outer} ${outer} 0 ${largeArc} 1 ${point(outer, end)}`,
    `L ${point(inner, end)}`,
    `A ${inner} ${inner} 0 ${largeArc} 0 ${point(inner, start)}`,
    'Z',
  ].join(' ');
}

export function DonutChart({ dados, size = component.chart.donutDiameter, strokeWidth = component.chart.donutStroke }: DonutChartProps) {
  const totalGeral = somarValores(dados.map((d) => d.total));
  const { width, fontScale } = useWindowDimensions();
  const valorTotal = formatBRL(totalGeral);
  const centerWidth = size - strokeWidth * 2 - spacing.sm;
  const mostrarTotalNoCentro = valorTotal.length * 13 * fontScale < centerWidth && fontScale <= 1.25;
  const legendaEmpilhada = width < 355 || fontScale > 1.25;
  const centro = size / 2;
  const raio = (size - strokeWidth) / 2;
  const setores = totalGeral > 0 ? dados.filter((item) => item.total > 0) : [];
  const [base, ...fatias] = setores;
  let acumulado = base?.total ?? 0;

  // O anel de base impede que a antisserrilha exponha o fundo nas junções.
  const arcos = fatias.map((item, idx) => {
    const inicio = (acumulado / totalGeral) * fullTurn;
    acumulado += item.total;
    const fim = idx === fatias.length - 1 ? fullTurn : (acumulado / totalGeral) * fullTurn;
    return { item, path: sectorPath(centro, centro, centro - strokeWidth, inicio, fim) };
  });

  return (
    <View style={styles.container}>
      <View style={styles.chartWrapper}>
        <Svg width={size} height={size} accessible={false}>
          <Circle
            cx={centro}
            cy={centro}
            r={raio}
            stroke={base?.cor ?? colors.surfaceMuted}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {arcos.map(({ item, path }, idx) => (
            <Path key={`${item.id_categoria ?? 'sem'}-${idx}`} d={path} fill={item.cor} />
          ))}
        </Svg>
      </View>
      <View style={[styles.totalLabel, mostrarTotalNoCentro && { position: 'absolute', top: 0, height: size, width: centerWidth }]}>
        <Text style={styles.centerTitulo}>Total</Text>
        <Text style={styles.centerValor}>{valorTotal}</Text>
      </View>

      <View style={styles.legenda}>
        {dados.map((item, idx) => (
          <View key={`${item.id_categoria ?? 'sem'}-${idx}`} style={[styles.legendaItem, legendaEmpilhada && styles.legendStacked]}>
            <View style={styles.legendaEsq}>
              <View style={[styles.dot, { backgroundColor: item.cor }]} />
              <Text style={styles.legendaNome}>
                {item.nome}
              </Text>
            </View>
            <View style={styles.legendaDir}>
              <Text style={styles.legendaValor}>{formatBRL(item.total)}</Text>
              <Text style={styles.legendaPct}>{item.percentual.toFixed(component.chart.percentDecimals)}%</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  chartWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  totalLabel: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  centerTitulo: {
    ...typography.caption,
    color: colors.textMuted,
  },
  centerValor: {
    ...typography.invoice,
    color: colors.heading,
    textAlign: 'center',
    marginTop: 2,
  },
  legenda: {
    width: '100%',
    gap: spacing.sm,
  },
  legendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  legendStacked: { flexDirection: 'column', alignItems: 'stretch', gap: spacing.xs },
  legendaEsq: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.sm,
  },
  dot: {
    width: component.chart.legendMarker,
    height: component.chart.legendMarker,
    borderRadius: radius.full,
    marginRight: spacing.sm,
  },
  legendaNome: {
    ...typography.caption,
    color: colors.text,
    flex: 1,
  },
  legendaDir: {
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  legendaValor: { ...typography.transactionValue, color: colors.heading, textAlign: 'right' },
  legendaPct: {
    ...typography.captionBold,
    color: colors.textMuted,
    minWidth: 44,
    textAlign: 'right',
  },
});
