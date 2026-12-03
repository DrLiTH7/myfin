import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ActionButton } from '@/src/components/ActionButton';
import { EmptyState } from '@/src/components/EmptyState';
import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { MonthSelector } from '@/src/components/MonthSelector';
import { ProgressBar } from '@/src/components/ProgressBar';
import { TransactionItem } from '@/src/components/TransactionItem';
import { useFinance } from '@/src/context/FinanceContext';
import {
  listarContas,
  listarItensFatura,
  obterFaturasDoMes,
  pagarFatura,
} from '@/src/services/cartaoService';
import { cardSurface, colors, component, iconTarget, radius, spacing, typography } from '@/src/theme/theme';
import { ContaCartao, FaturaCartao, TransacaoDetalhada } from '@/src/types/finance';
import { mostrarErro, mostrarToast } from '@/src/utils/feedback';
import { formatBRL } from '@/src/utils/formatters';

export default function CartoesScreen() {
  const router = useRouter();
  const {
    mesSelecionado,
    irParaMesAnterior,
    irParaProximoMes,
    refreshKey,
    triggerRefresh,
  } = useFinance();

  const [faturas, setFaturas] = useState<FaturaCartao[]>([]);
  const [contasComuns, setContasComuns] = useState<ContaCartao[]>([]);
  const [expandidoId, setExpandidoId] = useState<number | null>(null);
  const [itensExpandido, setItensExpandido] = useState<TransacaoDetalhada[]>([]);

  const carregarDados = useCallback(async () => {
    try {
      const [faturasData, contasData] = await Promise.all([
        obterFaturasDoMes(mesSelecionado),
        listarContas(['CORRENTE', 'CARTEIRA']),
      ]);
      setFaturas(faturasData);
      setContasComuns(contasData);

      if (expandidoId !== null) {
        const itens = await listarItensFatura(expandidoId, mesSelecionado);
        setItensExpandido(itens);
      }
    } catch (e) {
      mostrarErro('Erro ao carregar cartões', e);
    }
  }, [mesSelecionado, expandidoId]);

  useFocusEffect(
    useCallback(() => {
      if (refreshKey >= 0) {
        carregarDados();
      }
    }, [carregarDados, refreshKey])
  );

  const handleToggleExpandir = async (idCartao: number) => {
    if (expandidoId === idCartao) {
      setExpandidoId(null);
      setItensExpandido([]);
      return;
    }
    try {
      const itens = await listarItensFatura(idCartao, mesSelecionado);
      setExpandidoId(idCartao);
      setItensExpandido(itens);
    } catch (e) {
      mostrarErro('Erro ao carregar itens da fatura', e);
    }
  };

  const handlePagarFatura = (fatura: FaturaCartao) => {
    Alert.alert(
      'Pagar Fatura',
      `Confirmar pagamento da fatura de ${fatura.cartao.nome} (${formatBRL(fatura.totalPendente)})?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await pagarFatura(fatura.cartao.id, mesSelecionado);
              mostrarToast('Fatura paga com sucesso!');
              triggerRefresh();
            } catch (e) {
              mostrarErro('Erro ao pagar fatura', e);
            }
          },
        },
      ]
    );
  };

  const renderBadgeStatus = (status: FaturaCartao['status']) => {
    const config: { texto: string; icone: React.ComponentProps<typeof Ionicons>['name']; bg: string; fg: string } =
      status === 'PAGA'
        ? { texto: 'Paga', icone: 'checkmark-circle-outline', bg: colors.successLight, fg: colors.success }
        : status === 'ABERTA'
        ? { texto: 'Aberta', icone: 'time-outline', bg: colors.primaryLight, fg: colors.primary }
        : { texto: 'Sem gastos', icone: 'remove-circle-outline', bg: colors.surfaceMuted, fg: colors.textMuted };

    return (
      <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
        <Ionicons name={config.icone} size={component.statusBadge.iconSize} color={config.fg} />
        <Text style={[styles.statusText, { color: config.fg }]}>{config.texto}</Text>
      </View>
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <MonthSelector
        mes={mesSelecionado}
        onAnterior={irParaMesAnterior}
        onProximo={irParaProximoMes}
      />

      <ActionButton
        label="Novo Cartão / Conta"
        icone="add-circle-outline"
        onPress={() => router.push('/modal-cartao')}
      />

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Cartões de Crédito</Text>

        {faturas.length === 0 ? (
          <EmptyState
            icone="card-outline"
            titulo="Nenhum cartão cadastrado"
            subtitulo="Adicione seu cartão para controlar faturas e parcelas."
          />
        ) : (
          faturas.map((fatura) => {
            const expandido = expandidoId === fatura.cartao.id;
            const progresso =
              fatura.cartao.limite > 0 ? fatura.limiteUtilizado / fatura.cartao.limite : 0;

            return (
              <FocusableTouchable
                key={fatura.cartao.id}
                style={styles.cartaoCard}
                onPress={() => handleToggleExpandir(fatura.cartao.id)}
                onLongPress={() =>
                  router.push({
                    pathname: '/modal-cartao',
                    params: { id: String(fatura.cartao.id) },
                  })
                }
                accessible={false}
                focusable={false}
                activeOpacity={0.85}
              >
                <View style={styles.cartaoHeader}>
                  <View style={styles.cartaoTituloRow}>
                    <View style={[styles.corFaixa, { backgroundColor: fatura.cartao.cor }]} />
                    <View style={styles.cartaoTituloInfo}>
                      <Text style={styles.cartaoNome}>{fatura.cartao.nome}</Text>
                      <Text style={styles.cartaoDatas}>
                        Fecha dia {fatura.cartao.dia_fechamento} · Vence dia{' '}
                        {fatura.cartao.dia_vencimento}
                      </Text>
                    </View>
                  </View>

                  <FocusableTouchable
                    onPress={() =>
                      router.push({
                        pathname: '/modal-cartao',
                        params: { id: String(fatura.cartao.id) },
                      })
                    }
                    style={styles.editTarget}
                    accessibilityRole="button"
                    accessibilityLabel={`Editar cartão ${fatura.cartao.nome}`}
                  >
                    <Ionicons name="create-outline" size={component.creditCard.editIcon} color={colors.textMuted} />
                  </FocusableTouchable>
                </View>

                <View style={styles.faturaResumoRow}>
                  <View>
                    <Text style={styles.faturaLabel}>Fatura do mês</Text>
                    <Text style={styles.faturaValor}>{formatBRL(fatura.total)}</Text>
                  </View>
                  {renderBadgeStatus(fatura.status)}
                </View>

                <View style={styles.limiteBox}>
                  <ProgressBar progresso={progresso} cor={fatura.cartao.cor} />
                  <Text style={styles.limiteTexto}>
                    {formatBRL(fatura.limiteUtilizado)} usados de {formatBRL(fatura.cartao.limite)}
                  </Text>
                </View>

                <View style={styles.cartaoAcoes}>
                  <ActionButton
                    label="Pagar Fatura"
                    icone="checkmark-done-outline"
                    disabled={fatura.status !== 'ABERTA'}
                    onPress={() => handlePagarFatura(fatura)}
                  />

                  <FocusableTouchable
                    style={styles.expandHint}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: expandido }}
                    onPress={() => handleToggleExpandir(fatura.cartao.id)}
                  >
                    <Text style={styles.expandHintText}>
                      {expandido ? 'Ocultar itens' : `Ver itens (${fatura.qtdItens})`}
                    </Text>
                    <Ionicons
                      name={expandido ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={colors.primary}
                    />
                  </FocusableTouchable>
                </View>

                {expandido ? (
                  <View style={styles.itensLista}>
                    {itensExpandido.length === 0 ? (
                      <Text style={styles.semItensText}>
                        Nenhuma compra nesta fatura.
                      </Text>
                    ) : (
                      itensExpandido.map((item) => (
                        <TransactionItem
                          key={item.id}
                          item={item}
                          onPress={() =>
                            router.push({
                              pathname: '/modal-transacao',
                              params: { id: String(item.id) },
                            })
                          }
                        />
                      ))
                    )}
                  </View>
                ) : null}
              </FocusableTouchable>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Contas e Carteira</Text>
        {contasComuns.map((conta) => (
          <FocusableTouchable
            key={conta.id}
            style={styles.contaRow}
            accessibilityRole="button"
            accessibilityHint="Abre a edição da conta"
            onPress={() =>
              router.push({
                pathname: '/modal-cartao',
                params: { id: String(conta.id) },
              })
            }
          >
            <View style={[styles.corDot, { backgroundColor: conta.cor }]} />
            <View style={styles.contaInfo}>
              <Text style={styles.contaNome}>{conta.nome}</Text>
              <Text style={styles.contaTipo}>
                {conta.tipo === 'CORRENTE' ? 'Conta Corrente' : 'Carteira'}
              </Text>
            </View>
            <Ionicons name="create-outline" size={20} color={colors.textMuted} />
          </FocusableTouchable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.title,
    color: colors.heading,
  },
  cartaoCard: {
    ...cardSurface,
    borderRadius: component.creditCard.radius,
    padding: component.creditCard.padding,
    gap: spacing.md,
  },
  cartaoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cartaoTituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  corFaixa: {
    width: component.creditCard.identityWidth,
    alignSelf: 'stretch',
    borderRadius: radius.full,
    marginRight: spacing.md,
  },
  cartaoTituloInfo: {
    flex: 1,
  },
  cartaoNome: {
    ...typography.cardValue,
    color: colors.heading,
  },
  editTarget: iconTarget,
  cartaoDatas: {
    ...typography.caption,
    color: colors.textMuted,
  },
  faturaResumoRow: {
    gap: spacing.sm,
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  faturaLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  faturaValor: {
    ...typography.invoice,
    color: colors.heading,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: component.statusBadge.paddingHorizontal,
    paddingVertical: component.statusBadge.paddingVertical,
    borderRadius: component.statusBadge.radius,
  },
  statusText: { ...typography.label, flexShrink: 1 },
  limiteBox: {
    gap: spacing.xs,
  },
  limiteTexto: {
    ...typography.caption,
    fontVariant: typography.transactionValue.fontVariant,
    color: colors.textMuted,
  },
  cartaoAcoes: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  expandHint: {
    ...iconTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expandHintText: {
    ...typography.label,
    color: colors.primary,
    flexShrink: 1,
  },
  itensLista: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  semItensText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  contaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    ...cardSurface,
    minHeight: component.accountCard.minHeight,
    padding: component.accountCard.padding,
  },
  corDot: {
    width: component.accountCard.identitySize,
    height: component.accountCard.identitySize,
    borderRadius: radius.full,
    marginRight: spacing.md,
  },
  contaInfo: {
    flex: 1,
  },
  contaNome: {
    ...typography.bodyBold,
    color: colors.text,
  },
  contaTipo: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
