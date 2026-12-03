import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { ActionButton } from '@/src/components/ActionButton';
import { EmptyState } from '@/src/components/EmptyState';
import { Fab } from '@/src/components/Fab';
import { MonthSelector } from '@/src/components/MonthSelector';
import { SegmentedControl } from '@/src/components/SegmentedControl';
import { TransactionItem } from '@/src/components/TransactionItem';
import { useFinance } from '@/src/context/FinanceContext';
import {
  alternarStatus,
  clonarFixasMesAnterior,
  excluirGrupoParcelas,
  excluirOcorrenciaFixa,
  excluirTransacao,
  garantirFixasNoMes,
  listarTransacoesDoMes,
} from '@/src/services/transacaoService';
import { colors, fabClearance, spacing } from '@/src/theme/theme';
import { FiltroExtrato, TransacaoDetalhada } from '@/src/types/finance';
import { mostrarErro, mostrarToast } from '@/src/utils/feedback';

const OPCOES_FILTRO: { label: string; value: FiltroExtrato }[] = [
  { label: 'Todos', value: 'TODOS' },
  { label: 'Receitas', value: 'RECEITAS' },
  { label: 'Despesas', value: 'DESPESAS' },
  { label: 'Pendentes', value: 'PENDENTES' },
];

export default function ExtratoScreen() {
  const router = useRouter();
  const { fontScale, height } = useWindowDimensions();
  const scrollFilters = fontScale >= 1.3 || height < 560;
  const {
    mesSelecionado,
    irParaMesAnterior,
    irParaProximoMes,
    refreshKey,
    triggerRefresh,
  } = useFinance();

  const [filtro, setFiltro] = useState<FiltroExtrato>('TODOS');
  const [transacoes, setTransacoes] = useState<TransacaoDetalhada[]>([]);

  const carregar = useCallback(async () => {
    try {
      await garantirFixasNoMes(mesSelecionado);
      const lista = await listarTransacoesDoMes(mesSelecionado, filtro);
      setTransacoes(lista);
    } catch (e) {
      mostrarErro('Erro ao carregar extrato', e);
    }
  }, [mesSelecionado, filtro]);

  useFocusEffect(
    useCallback(() => {
      if (refreshKey >= 0) {
        carregar();
      }
    }, [carregar, refreshKey])
  );

  const handleClonarFixas = async () => {
    try {
      const inseridas = await clonarFixasMesAnterior(mesSelecionado);
      if (inseridas > 0) {
        mostrarToast(`${inseridas} lançamento(s) fixo(s) sincronizado(s).`);
        triggerRefresh();
      } else {
        mostrarToast('Todas as receitas e contas fixas já estão sincronizadas.');
      }
    } catch (e) {
      mostrarErro('Erro ao clonar contas fixas', e);
    }
  };

  const handleToggleStatus = async (item: TransacaoDetalhada) => {
    try {
      const novo = await alternarStatus(item.id);
      const isReceita = item.tipo !== 'DESPESA';
      const mensagem =
        novo === 1
          ? isReceita
            ? 'Marcado como recebido!'
            : 'Marcado como pago!'
          : 'Marcado como pendente.';
      mostrarToast(mensagem);
      triggerRefresh();
    } catch (e) {
      mostrarErro('Erro ao alterar status', e);
    }
  };

  const handleLongPress = (item: TransacaoDetalhada) => {
    if (item.total_parcelas > 1 && item.id_grupo_parcela) {
      const grupo = item.id_grupo_parcela;
      Alert.alert(
        'Excluir compra parcelada',
        `"${item.descricao}" (${item.parcela_atual}/${item.total_parcelas})`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Excluir apenas esta parcela',
            onPress: async () => {
              try {
                await excluirTransacao(item.id);
                mostrarToast('Parcela excluída.');
                triggerRefresh();
              } catch (e) {
                mostrarErro('Erro ao excluir parcela', e);
              }
            },
          },
          {
            text: 'Excluir todas as parcelas desta compra',
            style: 'destructive',
            onPress: async () => {
              try {
                await excluirGrupoParcelas(grupo);
                mostrarToast('Todas as parcelas foram excluídas.');
                triggerRefresh();
              } catch (e) {
                mostrarErro('Erro ao excluir parcelas', e);
              }
            },
          },
        ]
      );
      return;
    }

    if (item.id_recorrencia && item.fixa === 1) {
      Alert.alert(
        'Excluir lançamento fixo',
        `"${item.descricao}" se repete automaticamente todos os meses.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Excluir apenas neste mês',
            onPress: async () => {
              try {
                await excluirOcorrenciaFixa(item.id, false);
                mostrarToast('Lançamento excluído deste mês.');
                triggerRefresh();
              } catch (e) {
                mostrarErro('Erro ao excluir lançamento', e);
              }
            },
          },
          {
            text: 'Excluir e encerrar recorrência',
            style: 'destructive',
            onPress: async () => {
              try {
                await excluirOcorrenciaFixa(item.id, true);
                mostrarToast('Recorrência encerrada.');
                triggerRefresh();
              } catch (e) {
                mostrarErro('Erro ao encerrar recorrência', e);
              }
            },
          },
        ]
      );
      return;
    }

    Alert.alert(
      'Excluir lançamento',
      `Deseja realmente excluir "${item.descricao}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirTransacao(item.id);
              mostrarToast('Lançamento excluído.');
              triggerRefresh();
            } catch (e) {
              mostrarErro('Erro ao excluir lançamento', e);
            }
          },
        },
      ]
    );
  };

  const filters = (
    <View style={styles.headerContainer}>
      <MonthSelector
        mes={mesSelecionado}
        onAnterior={irParaMesAnterior}
        onProximo={irParaProximoMes}
      />

      <ActionButton
        label="Clonar fixas do mês anterior"
        icone="copy-outline"
        variant="complementary"
        onPress={handleClonarFixas}
      />

      <SegmentedControl
        scrollable
        options={OPCOES_FILTRO}
        value={filtro}
        onChange={setFiltro}
      />
    </View>
  );

  return (
    <View style={styles.screen}>
      {scrollFilters ? null : filters}
      <FlatList
        ListHeaderComponent={scrollFilters ? filters : undefined}
        data={transacoes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TransactionItem
            item={item}
            layout="detailed"
            onPress={() =>
              router.push({
                pathname: '/modal-transacao',
                params: { id: String(item.id) },
              })
            }
            onLongPress={() => handleLongPress(item)}
            onToggleStatus={() => handleToggleStatus(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icone="receipt-outline"
            titulo="Nenhum lançamento encontrado"
            subtitulo="Toque no botão + para adicionar uma receita ou despesa."
          />
        }
      />

      <Fab onPress={() => router.push('/modal-transacao')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: fabClearance,
  },
});
