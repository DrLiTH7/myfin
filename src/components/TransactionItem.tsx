import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { cardSurface, categoryFallback, colors, component, iconTarget, radius, typography } from '@/src/theme/theme';
import { TransacaoDetalhada } from '@/src/types/finance';
import { formatBRL, formatarDataBR } from '@/src/utils/formatters';

interface TransactionItemProps {
  item: TransacaoDetalhada;
  layout?: 'standard' | 'detailed';
  onPress?: () => void;
  onLongPress?: () => void;
  onToggleStatus?: () => void;
}

const row = component.transactionRow;
const tag = component.tag;

export function TransactionItem({ item, layout = 'standard', onPress, onLongPress, onToggleStatus }: TransactionItemProps) {
  const { width, fontScale } = useWindowDimensions();
  const detailed = layout === 'detailed';
  const compact = detailed || width < 390 || fontScale > 1.2;
  const isReceita = item.tipo !== 'DESPESA';
  const isPago = item.status_pago === 1;
  const corCategoria = item.categoria_cor ?? categoryFallback.other.foreground;
  const fundoCategoria = item.categoria_cor ? item.categoria_cor + '1A' : categoryFallback.other.background;
  const iconeCategoria = (item.categoria_icone ?? 'pricetag-outline') as React.ComponentProps<
    typeof Ionicons
  >['name'];
  const valor = (isReceita ? '+' : '-') + formatBRL(item.valor);
  const status = isPago ? (isReceita ? 'Recebido' : 'Pago') : 'Pendente';
  const statusAction = isPago ? 'Marcar como pendente' : isReceita ? 'Marcar como recebido' : 'Marcar como pago';

  const tags = item.total_parcelas > 1 || item.fixa === 1 ? (
    <View style={styles.tags}>
      {item.total_parcelas > 1 ? (
        <Text style={[styles.tag, styles.installment]}>
          {item.parcela_atual}/{item.total_parcelas}
        </Text>
      ) : null}
      {item.fixa === 1 ? <Text style={[styles.tag, styles.fixed]}>Fixa</Text> : null}
    </View>
  ) : null;

  const amount = (
    <Text style={[
      styles.valor,
      !compact && styles.inlineValue,
      detailed && styles.detailedValue,
      { color: isReceita ? colors.success : colors.danger },
    ]}>
      {valor}
    </Text>
  );

  const content = (
    <>
      <View style={[styles.identity, detailed && styles.detailedIdentity]}>
        <View style={[styles.iconBox, { backgroundColor: fundoCategoria }]}>
          <Ionicons name={iconeCategoria} size={row.categoryIcon} color={corCategoria} />
        </View>
        <View style={styles.info}>
          <Text style={styles.descricao}>{item.descricao}</Text>
          <Text style={styles.meta}>
            {item.conta_nome} · {formatarDataBR(item.data_compra)}
            {item.categoria_nome ? ' · ' + item.categoria_nome : ''}
          </Text>
          {detailed ? null : tags}
        </View>
      </View>
      {detailed ? (
        <View style={[styles.footer, onToggleStatus && styles.footerWithStatus]}>
          {tags}
          {amount}
        </View>
      ) : amount}
    </>
  );
  const contentStyle = [styles.content, compact && styles.stacked];

  return (
    <View style={[styles.container, detailed && styles.detailedContainer]}>
      {onPress || onLongPress ? (
        <FocusableTouchable
          style={contentStyle}
          accessibilityRole="button"
          onPress={onPress}
          onLongPress={onLongPress}
          accessibilityActions={onLongPress ? [{ name: 'longpress', label: 'Opções do lançamento' }] : undefined}
          onAccessibilityAction={({ nativeEvent }) => {
            if (nativeEvent.actionName === 'longpress') onLongPress?.();
          }}
          activeOpacity={0.75}
        >
          {content}
        </FocusableTouchable>
      ) : (
        <View style={contentStyle}>{content}</View>
      )}
      {onToggleStatus ? (
        <FocusableTouchable
          onPress={onToggleStatus}
          style={[styles.statusBtn, detailed && styles.detailedStatus]}
          accessibilityRole="button"
          accessibilityLabel={`${item.descricao}. ${status}. ${statusAction}`}
        >
          <Ionicons
            name={isPago ? 'checkmark-circle-outline' : 'ellipse-outline'}
            size={row.statusIcon}
            color={isPago ? colors.success : colors.warning}
          />
        </FocusableTouchable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...cardSurface,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: row.minHeight,
    padding: row.padding,
    marginBottom: row.gap,
  },
  detailedContainer: { alignItems: 'stretch' },
  content: {
    flex: 1,
    minHeight: component.header.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: row.gap,
  },
  stacked: { flexDirection: 'column', alignItems: 'stretch' },
  identity: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: row.gap },
  detailedIdentity: { flex: 0, alignItems: 'flex-start' },
  iconBox: {
    width: row.categoryTile,
    height: row.categoryTile,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  descricao: { ...typography.subtitle, color: colors.text },
  meta: { ...typography.caption, color: colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: tag.paddingVertical, marginTop: tag.paddingVertical },
  tag: {
    ...typography.captionBold,
    paddingHorizontal: tag.paddingHorizontal,
    paddingVertical: tag.paddingVertical,
    borderRadius: tag.radius,
    overflow: 'hidden',
  },
  installment: { color: tag.installmentFg, backgroundColor: tag.installmentBg },
  fixed: { color: tag.neutralFg, backgroundColor: tag.neutralBg },
  valor: { ...typography.transactionValue, textAlign: 'right' },
  inlineValue: { maxWidth: '56%' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: row.gap,
    minHeight: iconTarget.minHeight,
  },
  footerWithStatus: { paddingRight: iconTarget.minWidth },
  detailedValue: { marginLeft: 'auto', maxWidth: '100%' },
  statusBtn: iconTarget,
  detailedStatus: { position: 'absolute', right: row.padding, bottom: row.padding },
});
