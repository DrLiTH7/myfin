import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { ActionButton } from '@/src/components/ActionButton';
import { Chip } from '@/src/components/Chip';
import { EmptyState } from '@/src/components/EmptyState';
import { Fab } from '@/src/components/Fab';
import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { MiniCard } from '@/src/components/MiniCard';
import { MonthSelector } from '@/src/components/MonthSelector';
import { SaldoCard } from '@/src/components/SaldoCard';
import { TransactionItem } from '@/src/components/TransactionItem';
import { ATALHOS_RAPIDOS } from '@/src/constants/atalhos';
import { useFinance } from '@/src/context/FinanceContext';
import { obterFaturasDoMes, pagarFatura } from '@/src/services/cartaoService';
import {
  alternarStatus,
  calcularResumoMes,
  clonarFixasMesAnterior,
  garantirFixasNoMes,
  listarPendentesDiretas,
} from '@/src/services/transacaoService';
import { cardSurface, colors, component, fabClearance, iconTarget, radius, spacing, typography } from '@/src/theme/theme';
import { FaturaCartao, ResumoMes, TransacaoDetalhada } from '@/src/types/finance';
import { mostrarErro, mostrarToast } from '@/src/utils/feedback';
import { formatBRL } from '@/src/utils/formatters';

const RESUMO_INICIAL: ResumoMes = {
  receitaFixa: 0,
  rendaExtra: 0,
  receitaTotal: 0,
  despesasDiretas: 0,
  faturasCartoes: 0,
  despesasTotal: 0,
  saldoLivre: 0,
  totalPago: 0,
  totalPendente: 0,
};

export default function DashboardScreen() {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const stackCards = width < 340 || fontScale >= 1.3;
  const {
    mesSelecionado,
    irParaMesAnterior,
    irParaProximoMes,
    refreshKey,
    triggerRefresh,
  } = useFinance();

  const [resumo, setResumo] = useState<ResumoMes>(RESUMO_INICIAL);
  const [pendentes, setPendentes] = useState<TransacaoDetalhada[]>([]);
  const [faturasAbertas, setFaturasAbertas] = useState<FaturaCartao[]>([]);

  const carregarDados = useCallback(async () => {
    try {
      await garantirFixasNoMes(mesSelecionado);
      const [resumoData, pendentesData, faturasData] = await Promise.all([
        calcularResumoMes(mesSelecionado),
        listarPendentesDiretas(mesSelecionado),
        obterFaturasDoMes(mesSelecionado),
      ]);
      setResumo(resumoData);
      setPendentes(pendentesData.slice(0, 10));
      setFaturasAbertas(faturasData.filter((f) => f.status === 'ABERTA'));
    } catch (e) {
      mostrarErro('Erro ao carregar resumo', e);
    }
  }, [mesSelecionado]);

  useFocusEffect(
    useCallback(() => {
      if (refreshKey >= 0) {
        carregarDados();
      }
    }, [carregarDados, refreshKey])
  );

  const handleClonarFixas = async () => {
    try {
      const inseridas = await clonarFixasMesAnterior(mesSelecionado);
      if (inseridas > 0) {
        mostrarToast(`${inseridas} lançamento(s) fixo(s) importado(s).`);
        triggerRefresh();
      } else {
        mostrarToast('Todas as receitas e contas fixas já estão sincronizadas.');
      }
    } catch (e) {
      mostrarErro('Erro ao importar contas fixas', e);
    }
  };

  const handleToggleItem = async (id: number) => {
    try {
      const novoStatus = await alternarStatus(id);
      mostrarToast(novoStatus === 1 ? 'Marcado como pago!' : 'Marcado como pendente.');
      triggerRefresh();
    } catch (e) {
      mostrarErro('Erro ao atualizar status', e);
    }
  };

  const handlePagarFatura = (fatura: FaturaCartao) => {
    Alert.alert(
      'Pagar fatura',
      `Marcar a fatura de ${fatura.cartao.nome} (${formatBRL(fatura.totalPendente)}) como paga?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await pagarFatura(fatura.cartao.id, mesSelecionado);
              mostrarToast('Fatura marcada como paga!');
              triggerRefresh();
            } catch (e) {
              mostrarErro('Erro ao pagar fatura', e);
            }
          },
        },
      ]
    );
  };

  const semPendencias = pendentes.length === 0 && faturasAbertas.length === 0;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <MonthSelector
          mes={mesSelecionado}
          onAnterior={irParaMesAnterior}
          onProximo={irParaProximoMes}
        />

        <SaldoCard
          saldoLivre={resumo.saldoLivre}
          totalPago={resumo.totalPago}
          totalPendente={resumo.totalPendente}
        />

        <View style={styles.grid}>
          <View style={[styles.gridRow, stackCards && styles.gridStacked]}>
            <MiniCard
              fullWidth={stackCards}
              titulo="Receita Total"
              valor={formatBRL(resumo.receitaTotal)}
              subtitulo="Fixa + Extra"
              icone="trending-up-outline"
              corDestaque={colors.success}
            />
            <MiniCard
              fullWidth={stackCards}
              titulo="Despesas"
              valor={formatBRL(resumo.despesasTotal)}
              subtitulo={`Pagas: ${formatBRL(resumo.totalPago)}`}
              icone="trending-down-outline"
              corDestaque={colors.danger}
            />
          </View>
          <View style={[styles.gridRow, stackCards && styles.gridStacked]}>
            <MiniCard
              fullWidth={stackCards}
              titulo="Faturas Cartões"
              valor={formatBRL(resumo.faturasCartoes)}
              subtitulo="No mês"
              icone="card-outline"
              corDestaque={colors.primary}
            />
            <MiniCard
              fullWidth={stackCards}
              titulo="Renda Extra"
              valor={formatBRL(resumo.rendaExtra)}
              subtitulo="No mês"
              icone="sparkles-outline"
              corDestaque={colors.warning}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Atalhos Rápidos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {ATALHOS_RAPIDOS.map((atalho) => (
              <Chip
                key={atalho.id}
                label={atalho.label}
                icone={atalho.icone as React.ComponentProps<typeof Ionicons>['name']}
                onPress={() =>
                  router.push({
                    pathname: '/modal-transacao',
                    params: {
                      tipo: atalho.tipo,
                      categoriaNome: atalho.categoriaNome,
                      descricao: atalho.descricaoPadrao ?? '',
                    },
                  })
                }
              />
            ))}
          </ScrollView>
        </View>

        <ActionButton
          label="Importar contas fixas do mês anterior"
          icone="copy-outline"
          variant="complementary"
          onPress={handleClonarFixas}
        />

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Próximas Contas Pendentes</Text>

          {semPendencias ? (
            <EmptyState
              icone="checkmark-done-circle-outline"
              titulo="Tudo em dia!"
              subtitulo="Nenhuma conta ou fatura pendente neste mês."
            />
          ) : (
            <>
              {faturasAbertas.map((fatura) => (
                <View key={`fatura-${fatura.cartao.id}`} style={[styles.faturaRow, stackCards && styles.faturaStacked]}>
                  <View style={[styles.faturaBadge, { backgroundColor: `${fatura.cartao.cor}1A` }]}>
                    <Ionicons name="card-outline" size={20} color={fatura.cartao.cor} />
                  </View>
                  <View style={styles.faturaInfo}>
                    <Text style={styles.faturaNome}>
                      Fatura {fatura.cartao.nome}
                    </Text>
                    <Text style={styles.faturaMeta}>
                      {fatura.qtdItens} item(ns) · Vence dia {fatura.cartao.dia_vencimento}
                    </Text>
                  </View>
                  <View style={[styles.faturaRight, stackCards && styles.faturaRightStacked]}>
                    <Text style={styles.faturaValor}>
                      -{formatBRL(fatura.totalPendente)}
                    </Text>
                    <FocusableTouchable
                      onPress={() => handlePagarFatura(fatura)}
                      accessibilityRole="button"
                      accessibilityLabel={`Marcar fatura ${fatura.cartao.nome} como paga`}
                      style={styles.faturaCheck}
                    >
                      <Ionicons name="ellipse-outline" size={component.transactionRow.statusIcon} color={colors.warning} />
                    </FocusableTouchable>
                  </View>
                </View>
              ))}

              {pendentes.map((item) => (
                <TransactionItem
                  key={item.id}
                  item={item}
                  onPress={() =>
                    router.push({
                      pathname: '/modal-transacao',
                      params: { id: String(item.id) },
                    })
                  }
                  onToggleStatus={() => handleToggleItem(item.id)}
                />
              ))}
            </>
          )}
        </View>
      </ScrollView>

      <Fab onPress={() => router.push('/modal-transacao')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: component.screen.sectionGap,
    paddingBottom: fabClearance,
  },
  grid: {
    gap: spacing.sm,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  gridStacked: {
    flexDirection: 'column',
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.title,
    color: colors.heading,
  },
  faturaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    ...cardSurface,
    padding: spacing.md,
  },
  faturaStacked: { flexWrap: 'wrap' },
  faturaBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  faturaInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  faturaNome: {
    ...typography.bodyBold,
    color: colors.text,
  },
  faturaMeta: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  faturaRight: {
    maxWidth: '52%',
    alignItems: 'flex-end',
  },
  faturaRightStacked: { maxWidth: '100%', width: '100%' },
  faturaValor: {
    ...typography.transactionValue,
    textAlign: 'right',
    color: colors.danger,
  },
  faturaCheck: {
    ...iconTarget,
  },
});
