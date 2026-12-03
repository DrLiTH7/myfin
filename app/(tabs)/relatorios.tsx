import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ActionButton } from '@/src/components/ActionButton';
import { BarChart } from '@/src/components/BarChart';
import { DonutChart } from '@/src/components/DonutChart';
import { EmptyState } from '@/src/components/EmptyState';
import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { MonthSelector } from '@/src/components/MonthSelector';
import { SegmentedControl } from '@/src/components/SegmentedControl';
import { TextField } from '@/src/components/TextField';
import { useFinance } from '@/src/context/FinanceContext';
import {
  SnapshotInfo,
  exportarBackup,
  importarBackup,
  obterUltimoSnapshot,
  restaurarUltimoSnapshot,
  selecionarEValidarBackup,
} from '@/src/database/backupService';
import {
  criarCategoria,
  excluirCategoria,
  listarCategorias,
} from '@/src/services/categoriaService';
import {
  garantirFixasNoMes,
  obterDespesasPorCategoria,
  obterProjecao,
} from '@/src/services/transacaoService';
import { PALETA_CORES, cardSurface, colors, component, iconTarget, radius, spacing, typography } from '@/src/theme/theme';
import {
  Categoria,
  DespesaCategoria,
  ProjecaoMes,
  TipoCategoria,
} from '@/src/types/finance';
import { mostrarErro, mostrarToast } from '@/src/utils/feedback';

const OPCOES_TIPO_CAT: { label: string; value: TipoCategoria }[] = [
  { label: 'Despesa', value: 'DESPESA' },
  { label: 'Receita', value: 'RECEITA' },
];

export default function RelatoriosScreen() {
  const {
    mesSelecionado,
    irParaMesAnterior,
    irParaProximoMes,
    refreshKey,
    triggerRefresh,
  } = useFinance();

  const [despesasCat, setDespesasCat] = useState<DespesaCategoria[]>([]);
  const [projecao, setProjecao] = useState<ProjecaoMes[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [ultimoSnapshot, setUltimoSnapshot] = useState<SnapshotInfo | null>(null);

  const [novoNomeCat, setNovoNomeCat] = useState('');
  const [novoTipoCat, setNovoTipoCat] = useState<TipoCategoria>('DESPESA');
  const [processandoBackup, setProcessandoBackup] = useState(false);

  const carregarDados = useCallback(async () => {
    try {
      await garantirFixasNoMes(mesSelecionado);
      const [despData, projData, catsData] = await Promise.all([
        obterDespesasPorCategoria(mesSelecionado),
        obterProjecao(mesSelecionado, 6),
        listarCategorias(),
      ]);
      setDespesasCat(despData);
      setProjecao(projData);
      setCategorias(catsData);
    } catch (e) {
      mostrarErro('Erro ao carregar relatórios', e);
    }

    try {
      setUltimoSnapshot(obterUltimoSnapshot());
    } catch {
      setUltimoSnapshot(null);
    }
  }, [mesSelecionado]);

  useFocusEffect(
    useCallback(() => {
      if (refreshKey >= 0) {
        carregarDados();
      }
    }, [carregarDados, refreshKey])
  );

  const handleExportar = async () => {
    setProcessandoBackup(true);
    try {
      await exportarBackup();
      mostrarToast('Backup exportado!');
    } catch (e) {
      mostrarErro('Erro ao exportar backup', e);
    } finally {
      setProcessandoBackup(false);
    }
  };

  const handleImportar = async () => {
    setProcessandoBackup(true);
    try {
      const validado = await selecionarEValidarBackup();
      if (!validado) return;

      const { backup, resumo, versaoOriginal } = validado;
      const avisoVersao =
        versaoOriginal === 1
          ? '\n\nBackup de versão antiga (v1): valores serão convertidos.'
          : versaoOriginal === 2
          ? '\n\nBackup de versão anterior (v2): será atualizado automaticamente.'
          : '';

      Alert.alert(
        'Restaurar Backup',
        `Isso substituirá todos os dados atuais por:\n• ${resumo.contas} conta(s)/cartão(ões)\n• ${resumo.categorias} categoria(s)\n• ${resumo.transacoes} transação(ões)\n\nUma cópia dos dados atuais será salva automaticamente antes.${avisoVersao}\n\nDeseja continuar?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Substituir Dados',
            style: 'destructive',
            onPress: async () => {
              try {
                await importarBackup(backup);
                mostrarToast('Backup restaurado com sucesso!');
                triggerRefresh();
              } catch (err) {
                mostrarErro('Erro ao restaurar backup', err);
              }
            },
          },
        ]
      );
    } catch (e) {
      mostrarErro('Arquivo de backup inválido', e);
    } finally {
      setProcessandoBackup(false);
    }
  };

  const handleDesfazerImportacao = () => {
    if (!ultimoSnapshot) return;

    Alert.alert(
      'Desfazer última importação',
      `Os dados atuais serão substituídos pelo estado salvo em ${ultimoSnapshot.rotulo}.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar Cópia',
          style: 'destructive',
          onPress: async () => {
            setProcessandoBackup(true);
            try {
              await restaurarUltimoSnapshot();
              mostrarToast('Backup anterior restaurado!');
              triggerRefresh();
            } catch (e) {
              mostrarErro('Erro ao desfazer importação', e);
            } finally {
              setProcessandoBackup(false);
            }
          },
        },
      ]
    );
  };

  const handleAdicionarCategoria = async () => {
    if (!novoNomeCat.trim()) {
      Alert.alert('Validação', 'Informe o nome da nova categoria.');
      return;
    }
    try {
      const cor = PALETA_CORES[categorias.length % PALETA_CORES.length];
      await criarCategoria({
        nome: novoNomeCat,
        tipo: novoTipoCat,
        icone: novoTipoCat === 'RECEITA' ? 'cash-outline' : 'pricetag-outline',
        cor,
      });
      setNovoNomeCat('');
      mostrarToast('Categoria adicionada!');
      triggerRefresh();
    } catch (e) {
      mostrarErro('Erro ao adicionar categoria', e);
    }
  };

  const handleExcluirCategoria = (cat: Categoria) => {
    Alert.alert(
      'Remover categoria',
      `Deseja remover a categoria "${cat.nome}"? Lançamentos vinculados ficarão sem categoria.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirCategoria(cat.id);
              mostrarToast('Categoria removida.');
              triggerRefresh();
            } catch (e) {
              mostrarErro('Erro ao remover categoria', e);
            }
          },
        },
      ]
    );
  };

  const catsDespesa = categorias.filter((c) => c.tipo === 'DESPESA');
  const catsReceita = categorias.filter((c) => c.tipo === 'RECEITA');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <MonthSelector
        mes={mesSelecionado}
        onAnterior={irParaMesAnterior}
        onProximo={irParaProximoMes}
      />

      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.cardTitle}>Despesas por Categoria</Text>
        {despesasCat.length === 0 ? (
          <EmptyState
            icone="pie-chart-outline"
            titulo="Sem despesas no mês"
            subtitulo="Adicione gastos para visualizar a distribuição por categoria."
          />
        ) : (
          <DonutChart dados={despesasCat} />
        )}
      </View>

      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.cardTitle}>Projeção dos Próximos 6 Meses</Text>
        <BarChart dados={projecao} />
      </View>

      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.cardTitle}>Dados e Backup (JSON)</Text>
        <Text style={styles.cardDesc}>
          Seus dados ficam armazenados 100% offline no dispositivo. Exporte backups periódicos para
          mantê-los seguros.
        </Text>
        <View style={styles.backupBtns}>
          <ActionButton
            label="Exportar Backup (JSON)"
            icone="share-outline"
            onPress={handleExportar}
            disabled={processandoBackup}
          />

          <ActionButton
            label="Importar Backup (JSON)"
            icone="download-outline"
            variant="complementary"
            onPress={handleImportar}
            disabled={processandoBackup}
          />

          {ultimoSnapshot ? (
            <View style={styles.undoContainer}>
              <ActionButton
                label="Desfazer última importação"
                icone="arrow-undo-outline"
                variant="complementary"
                onPress={handleDesfazerImportacao}
                disabled={processandoBackup}
              />
              <Text style={styles.undoCaption}>Cópia de {ultimoSnapshot.rotulo}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.cardTitle}>Gerenciar Categorias</Text>

        <SegmentedControl
          options={OPCOES_TIPO_CAT}
          value={novoTipoCat}
          onChange={setNovoTipoCat}
        />

        <View style={styles.novaCatRow}>
          <TextField
            style={styles.novaCatInput}
            accessibilityLabel="Nome da nova categoria"
            value={novoNomeCat}
            onChangeText={setNovoNomeCat}
            placeholder="Nome da nova categoria..."
          />
          <FocusableTouchable
            style={styles.addCatBtn}
            accessibilityRole="button"
            accessibilityLabel="Adicionar categoria"
            onPress={handleAdicionarCategoria}
          >
            <Ionicons name="add" size={20} color={colors.white} />
          </FocusableTouchable>
        </View>

        <Text style={styles.grupoLabel}>Despesas ({catsDespesa.length})</Text>
        {catsDespesa.map((cat) => (
          <View key={cat.id} style={styles.catRow}>
            <View style={styles.catInfo}>
              <View style={[styles.catIcon, { backgroundColor: `${cat.cor}1A` }]}>
                <Ionicons
                  name={cat.icone as React.ComponentProps<typeof Ionicons>['name']}
                  size={component.categoryListRow.iconSize}
                  color={cat.cor}
                />
              </View>
              <Text style={styles.catNome}>{cat.nome}</Text>
            </View>
            <FocusableTouchable
              onPress={() => handleExcluirCategoria(cat)}
              style={styles.catDelete}
              accessibilityRole="button"
              accessibilityLabel={`Excluir categoria ${cat.nome}`}
            >
              <Ionicons name="trash-outline" size={component.categoryListRow.deleteIcon} color={colors.danger} />
            </FocusableTouchable>
          </View>
        ))}

        <Text style={[styles.grupoLabel, { marginTop: spacing.md }]}>
          Receitas ({catsReceita.length})
        </Text>
        {catsReceita.map((cat) => (
          <View key={cat.id} style={styles.catRow}>
            <View style={styles.catInfo}>
              <View style={[styles.catIcon, { backgroundColor: `${cat.cor}1A` }]}>
                <Ionicons
                  name={cat.icone as React.ComponentProps<typeof Ionicons>['name']}
                  size={component.categoryListRow.iconSize}
                  color={cat.cor}
                />
              </View>
              <Text style={styles.catNome}>{cat.nome}</Text>
            </View>
            <FocusableTouchable
              onPress={() => handleExcluirCategoria(cat)}
              style={styles.catDelete}
              accessibilityRole="button"
              accessibilityLabel={`Excluir categoria ${cat.nome}`}
            >
              <Ionicons name="trash-outline" size={component.categoryListRow.deleteIcon} color={colors.danger} />
            </FocusableTouchable>
          </View>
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
    gap: component.reportCard.sectionGap,
    paddingBottom: spacing.xxl,
  },
  card: {
    ...cardSurface,
    borderRadius: component.reportCard.radius,
    padding: component.reportCard.padding,
    gap: spacing.md,
  },
  cardTitle: { ...typography.title, color: colors.heading },
  cardDesc: {
    ...typography.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },
  backupBtns: {
    gap: spacing.sm,
  },
  undoContainer: {
    gap: 4,
  },
  undoCaption: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  novaCatRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  novaCatInput: { flex: 1 },
  addCatBtn: {
    ...iconTarget,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  grupoLabel: {
    ...typography.captionBold,
    color: colors.textMuted,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: component.categoryListRow.minHeight,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  catDelete: iconTarget,
  catIcon: {
    width: component.categoryListRow.iconTile,
    height: component.categoryListRow.iconTile,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  catNome: {
    flexShrink: 1,
    ...typography.body,
    color: colors.text,
  },
});
