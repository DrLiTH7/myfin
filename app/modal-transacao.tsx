import { Ionicons } from '@expo/vector-icons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionButton } from '@/src/components/ActionButton';
import { Chip } from '@/src/components/Chip';
import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { SegmentedControl } from '@/src/components/SegmentedControl';
import { SwitchRow } from '@/src/components/SwitchRow';
import { TextField, fieldSurface } from '@/src/components/TextField';
import { useFinance } from '@/src/context/FinanceContext';
import { listarContas } from '@/src/services/cartaoService';
import { listarCategorias } from '@/src/services/categoriaService';
import {
  atualizarTransacao,
  contarOcorrenciasFuturasFixas,
  criarTransacao,
  excluirGrupoParcelas,
  excluirOcorrenciaFixa,
  excluirTransacao,
  obterTransacao,
} from '@/src/services/transacaoService';
import { cardSurface, colors, component, iconTarget, radius, spacing, typography } from '@/src/theme/theme';
import {
  Categoria,
  ContaCartao,
  TipoTransacao,
  TransacaoDetalhada,
} from '@/src/types/finance';
import { calcularMesPrimeiraParcela, hojeISO } from '@/src/utils/dateLogic';
import { mostrarErro, mostrarToast } from '@/src/utils/feedback';
import {
  centavosDigitadosParaValor,
  formatBRL,
  formatarDataBR,
  formatarMesExtenso,
  valorParaCentavosDigitados,
} from '@/src/utils/formatters';
import { dividirEmParcelas } from '@/src/utils/money';

const OPCOES_TIPO: { label: string; value: TipoTransacao }[] = [
  { label: 'Despesa', value: 'DESPESA' },
  { label: 'Receita Fixa', value: 'RECEITA_FIXA' },
  { label: 'Renda Extra', value: 'RENDA_EXTRA' },
];

const PARCELAS_RAPIDAS = [1, 2, 3, 6, 10, 12];

function parseLocalISO(dataISO: string): Date {
  const [ano, mes, dia] = dataISO.split('-').map(Number);
  return new Date(ano, (mes || 1) - 1, dia || 1);
}

function dateParaISO(date: Date): string {
  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const dia = String(date.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export default function ModalTransacaoScreen() {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const [dateFocused, setDateFocused] = useState(false);
  const navigation = useNavigation();
  const params = useLocalSearchParams<{
    id?: string;
    tipo?: string;
    categoriaNome?: string;
    descricao?: string;
  }>();

  const { triggerRefresh } = useFinance();

  const editId = params.id ? Number(params.id) : null;
  const isEditMode = editId !== null && Number.isFinite(editId);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [contas, setContas] = useState<ContaCartao[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [transacaoOriginal, setTransacaoOriginal] = useState<TransacaoDetalhada | null>(null);

  const [tipo, setTipo] = useState<TipoTransacao>(() => {
    if (
      params.tipo === 'DESPESA' ||
      params.tipo === 'RECEITA_FIXA' ||
      params.tipo === 'RENDA_EXTRA'
    ) {
      return params.tipo;
    }
    return 'DESPESA';
  });
  const [digitosValor, setDigitosValor] = useState('');
  const [descricao, setDescricao] = useState(params.descricao ?? '');
  const [dataCompra, setDataCompra] = useState(() => hojeISO());
  const [idConta, setIdConta] = useState<number | null>(null);
  const [idCategoria, setIdCategoria] = useState<number | null>(null);
  const [totalParcelas, setTotalParcelas] = useState(1);
  const [statusPago, setStatusPago] = useState(false);
  const [fixa, setFixa] = useState(() => params.tipo === 'RECEITA_FIXA');

  useEffect(() => {
    navigation.setOptions({
      title: isEditMode ? 'Editar Lançamento' : 'Novo Lançamento',
    });
  }, [isEditMode, navigation]);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const [contasList, catsList] = await Promise.all([
          listarContas(),
          listarCategorias(),
        ]);

        if (!ativo) return;
        setContas(contasList);
        setCategorias(catsList);

        if (isEditMode && editId) {
          const item = await obterTransacao(editId);
          if (!ativo) return;
          if (!item) {
            Alert.alert('Aviso', 'Lançamento não encontrado.');
            router.back();
            return;
          }
          setTransacaoOriginal(item);
          setTipo(item.tipo);
          setDigitosValor(valorParaCentavosDigitados(item.valor));
          setDescricao(item.descricao);
          setDataCompra(item.data_compra);
          setIdConta(item.id_conta_cartao);
          setIdCategoria(item.id_categoria);
          setStatusPago(item.status_pago === 1);
          setFixa(item.fixa === 1);
        } else {
          const tipoInicial: TipoTransacao =
            params.tipo === 'RECEITA_FIXA' || params.tipo === 'RENDA_EXTRA'
              ? params.tipo
              : 'DESPESA';
          const contasValidas =
            tipoInicial === 'DESPESA'
              ? contasList
              : contasList.filter((c) => c.tipo !== 'CARTAO');
          if (contasValidas.length > 0) {
            setIdConta(contasValidas[0].id);
          }

          const tipoCat = tipoInicial === 'DESPESA' ? 'DESPESA' : 'RECEITA';
          const catsValidas = catsList.filter((c) => c.tipo === tipoCat);
          if (params.categoriaNome) {
            const alvo = catsValidas.find(
              (c) => c.nome.toLowerCase() === params.categoriaNome!.toLowerCase()
            );
            if (alvo) {
              setIdCategoria(alvo.id);
            } else if (catsValidas.length > 0) {
              setIdCategoria(catsValidas[0].id);
            }
          } else if (catsValidas.length > 0) {
            setIdCategoria(catsValidas[0].id);
          }
        }
      } catch (e) {
        mostrarErro('Erro ao carregar formulário', e);
      } finally {
        if (ativo) setCarregando(false);
      }
    })();

    return () => {
      ativo = false;
    };
  }, [editId, isEditMode, params.categoriaNome, params.tipo, router]);

  const contasDisponiveis = useMemo(() => {
    if (tipo === 'DESPESA') return contas;
    return contas.filter((c) => c.tipo !== 'CARTAO');
  }, [contas, tipo]);

  const categoriasDisponiveis = useMemo(() => {
    const tipoCat = tipo === 'DESPESA' ? 'DESPESA' : 'RECEITA';
    return categorias.filter((c) => c.tipo === tipoCat);
  }, [categorias, tipo]);

  const handleChangeTipo = (novoTipo: TipoTransacao) => {
    setTipo(novoTipo);
    if (novoTipo === 'RECEITA_FIXA') {
      setFixa(true);
    } else if (novoTipo === 'RENDA_EXTRA') {
      setFixa(false);
    }
    const proximasContas =
      novoTipo === 'DESPESA' ? contas : contas.filter((c) => c.tipo !== 'CARTAO');
    if (proximasContas.length > 0 && !proximasContas.some((c) => c.id === idConta)) {
      setIdConta(proximasContas[0].id);
    }
    const tipoCat = novoTipo === 'DESPESA' ? 'DESPESA' : 'RECEITA';
    const proximasCats = categorias.filter((c) => c.tipo === tipoCat);
    if (proximasCats.length > 0 && !proximasCats.some((c) => c.id === idCategoria)) {
      setIdCategoria(proximasCats[0].id);
    }
  };

  const contaSelecionada = useMemo(
    () => contas.find((c) => c.id === idConta) ?? null,
    [contas, idConta]
  );

  const valorNumerico = useMemo(
    () => centavosDigitadosParaValor(digitosValor),
    [digitosValor]
  );

  const ehParceladaExistente = (transacaoOriginal?.total_parcelas ?? 1) > 1;
  const mostrarSeletorParcelas =
    !isEditMode && tipo === 'DESPESA' && contaSelecionada?.tipo === 'CARTAO';
  const mostrarSwitchesConta =
    contaSelecionada !== null && contaSelecionada.tipo !== 'CARTAO' && !ehParceladaExistente;

  const simuladorParcelas = useMemo(() => {
    if (!mostrarSeletorParcelas || !contaSelecionada) return null;
    const primeiroMes = calcularMesPrimeiraParcela(
      dataCompra,
      contaSelecionada.dia_fechamento ?? 1
    );
    const valorParcela =
      valorNumerico > 0 ? dividirEmParcelas(valorNumerico, totalParcelas)[0] : 0;
    return {
      primeiroMesExtenso: formatarMesExtenso(primeiroMes),
      valorParcela,
    };
  }, [mostrarSeletorParcelas, contaSelecionada, dataCompra, valorNumerico, totalParcelas]);

  const abrirCalendario = () => {
    if (ehParceladaExistente) return;
    DateTimePickerAndroid.open({
      value: parseLocalISO(dataCompra),
      mode: 'date',
      onChange: (_event, selectedDate) => {
        if (selectedDate) {
          setDataCompra(dateParaISO(selectedDate));
        }
      },
    });
  };

  const executarAtualizacao = async (aplicarEmFuturos: boolean) => {
    if (!editId || !idConta) return;
    setSalvando(true);
    try {
      await atualizarTransacao(
        editId,
        {
          descricao,
          valor: valorNumerico,
          id_categoria: idCategoria,
          status_pago: statusPago ? 1 : 0,
          fixa: fixa ? 1 : 0,
          data_compra: ehParceladaExistente ? undefined : dataCompra,
          id_conta_cartao: ehParceladaExistente ? undefined : idConta,
        },
        { aplicarEmFuturos }
      );
      mostrarToast(
        aplicarEmFuturos
          ? 'Lançamento e meses futuros atualizados!'
          : 'Lançamento atualizado!'
      );
      triggerRefresh();
      router.back();
    } catch (e) {
      mostrarErro('Erro ao salvar lançamento', e);
    } finally {
      setSalvando(false);
    }
  };

  const handleSalvar = async () => {
    if (valorNumerico <= 0) {
      Alert.alert('Validação', 'Informe um valor maior que zero.');
      return;
    }
    if (!descricao.trim()) {
      Alert.alert('Validação', 'Informe a descrição do lançamento.');
      return;
    }
    if (!idConta) {
      Alert.alert('Validação', 'Selecione uma conta ou cartão.');
      return;
    }

    if (isEditMode && editId) {
      if (
        transacaoOriginal?.id_recorrencia &&
        fixa &&
        !ehParceladaExistente
      ) {
        try {
          const qtdFuturas = await contarOcorrenciasFuturasFixas(
            transacaoOriginal.id_recorrencia,
            transacaoOriginal.mes_referencia
          );
          if (qtdFuturas > 0) {
            Alert.alert(
              'Atualizar lançamento fixo',
              `Existem ${qtdFuturas} mês(es) seguinte(s) já gerado(s) para este lançamento. Onde deseja aplicar as alterações?`,
              [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Apenas este mês',
                  onPress: () => executarAtualizacao(false),
                },
                {
                  text: 'Este e próximos meses',
                  onPress: () => executarAtualizacao(true),
                },
              ]
            );
            return;
          }
        } catch (e) {
          mostrarErro('Erro ao verificar meses futuros', e);
          return;
        }
      }
      await executarAtualizacao(false);
      return;
    }

    setSalvando(true);
    try {
      await criarTransacao({
        descricao,
        valorTotal: valorNumerico,
        data_compra: dataCompra,
        tipo,
        id_conta_cartao: idConta,
        id_categoria: idCategoria,
        total_parcelas: mostrarSeletorParcelas ? totalParcelas : 1,
        status_pago: contaSelecionada?.tipo === 'CARTAO' ? 0 : statusPago ? 1 : 0,
        fixa: contaSelecionada?.tipo === 'CARTAO' ? 0 : fixa ? 1 : 0,
      });
      mostrarToast('Lançamento salvo!');
      triggerRefresh();
      router.back();
    } catch (e) {
      mostrarErro('Erro ao salvar lançamento', e);
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = () => {
    if (!transacaoOriginal) return;

    if (transacaoOriginal.total_parcelas > 1 && transacaoOriginal.id_grupo_parcela) {
      const grupo = transacaoOriginal.id_grupo_parcela;
      Alert.alert(
        'Excluir compra parcelada',
        `Parcela ${transacaoOriginal.parcela_atual}/${transacaoOriginal.total_parcelas} de "${transacaoOriginal.descricao}"`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Excluir apenas esta parcela',
            onPress: async () => {
              try {
                await excluirTransacao(transacaoOriginal.id);
                mostrarToast('Parcela excluída.');
                triggerRefresh();
                router.back();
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
                router.back();
              } catch (e) {
                mostrarErro('Erro ao excluir parcelas', e);
              }
            },
          },
        ]
      );
      return;
    }

    if (transacaoOriginal.id_recorrencia && transacaoOriginal.fixa === 1) {
      Alert.alert(
        'Excluir lançamento fixo',
        `"${transacaoOriginal.descricao}" se repete automaticamente todos os meses.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Excluir apenas neste mês',
            onPress: async () => {
              try {
                await excluirOcorrenciaFixa(transacaoOriginal.id, false);
                mostrarToast('Lançamento excluído deste mês.');
                triggerRefresh();
                router.back();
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
                await excluirOcorrenciaFixa(transacaoOriginal.id, true);
                mostrarToast('Recorrência encerrada.');
                triggerRefresh();
                router.back();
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
      `Deseja excluir "${transacaoOriginal.descricao}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirTransacao(transacaoOriginal.id);
              mostrarToast('Lançamento excluído.');
              triggerRefresh();
              router.back();
            } catch (e) {
              mostrarErro('Erro ao excluir lançamento', e);
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: spacing.xxl + bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        {!isEditMode ? (
          <SegmentedControl
            options={OPCOES_TIPO}
            value={tipo}
            onChange={handleChangeTipo}
          />
        ) : null}

        <View style={styles.valorBox}>
          <Text style={styles.label}>
            {mostrarSeletorParcelas && totalParcelas > 1 ? 'Valor Total da Compra' : 'Valor'}
          </Text>
          <TextField
            currency="hero"
            accessibilityLabel={mostrarSeletorParcelas && totalParcelas > 1 ? 'Valor Total da Compra' : 'Valor'}
            value={formatBRL(valorNumerico)}
            onChangeText={(txt) => setDigitosValor(txt.replace(/\D/g, '').slice(0, 12))}
            keyboardType="number-pad"
            placeholder="R$ 0,00"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Descrição</Text>
          <TextField
            accessibilityLabel="Descrição"
            value={descricao}
            onChangeText={setDescricao}
            placeholder="Ex: Supermercado, Conta de luz, Salário..."
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Data</Text>
          <Pressable
            style={({ pressed }) => [
              styles.dateBtn,
              ehParceladaExistente && styles.disabledBox,
              dateFocused && styles.dateFocused,
              pressed && styles.datePressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={'Data, ' + formatarDataBR(dataCompra)}
            accessibilityState={{ disabled: ehParceladaExistente }}
            onFocus={() => setDateFocused(true)}
            onBlur={() => setDateFocused(false)}
            onPress={abrirCalendario}
            disabled={ehParceladaExistente}
          >
            <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.dateText}>{formatarDataBR(dataCompra)}</Text>
          </Pressable>
          {ehParceladaExistente ? (
            <Text style={styles.hint}>
              Data e cartão não podem ser alterados em compras parceladas.
            </Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Conta / Cartão</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {contasDisponiveis.map((conta) => {
              const disabled = ehParceladaExistente && conta.id !== idConta;
              if (disabled) return null;
              return (
                <Chip
                  key={conta.id}
                  label={conta.nome}
                  colorDot={conta.cor}
                  selected={conta.id === idConta}
                  disabled={ehParceladaExistente}
                  onPress={() => {
                    if (!ehParceladaExistente) setIdConta(conta.id);
                  }}
                />
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Categoria</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categoriasDisponiveis.map((cat) => (
              <Chip
                key={cat.id}
                label={cat.nome}
                icone={cat.icone as React.ComponentProps<typeof Ionicons>['name']}
                iconColor={cat.cor}
                selected={cat.id === idCategoria}
                onPress={() => setIdCategoria(cat.id)}
              />
            ))}
          </ScrollView>
        </View>

        {mostrarSeletorParcelas ? (
          <View style={styles.parcelasCard}>
            <View style={styles.parcelasHeader}>
              <Text style={styles.label}>Número de Parcelas</Text>
              <View style={styles.stepper}>
                <FocusableTouchable
                  style={styles.stepTarget}
                  accessibilityRole="button"
                  accessibilityLabel="Diminuir número de parcelas"
                  onPress={() => setTotalParcelas((p) => Math.max(1, p - 1))}
                >
                  <View style={styles.stepBtn}>
                    <Ionicons name="remove" size={component.statusBadge.iconSize} color={colors.text} />
                  </View>
                </FocusableTouchable>
                <Text style={styles.stepValue}>{totalParcelas}x</Text>
                <FocusableTouchable
                  style={styles.stepTarget}
                  accessibilityRole="button"
                  accessibilityLabel="Aumentar número de parcelas"
                  onPress={() => setTotalParcelas((p) => Math.min(24, p + 1))}
                >
                  <View style={[styles.stepBtn, styles.stepPlus]}>
                    <Ionicons name="add" size={component.statusBadge.iconSize} color={component.stepper.plusFg} />
                  </View>
                </FocusableTouchable>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.parcelasChips}>
              {PARCELAS_RAPIDAS.map((n) => (
                <Chip
                  key={n}
                  label={`${n}x`}
                  selected={totalParcelas === n}
                  onPress={() => setTotalParcelas(n)}
                />
              ))}
            </ScrollView>

            {simuladorParcelas ? (
              <View style={styles.simuladorBox}>
                <Ionicons name="information-circle-outline" size={component.callout.iconSize} color={colors.primary} />
                <Text style={styles.simuladorText}>
                  1ª fatura: {simuladorParcelas.primeiroMesExtenso} · Parcela de{' '}
                  {formatBRL(simuladorParcelas.valorParcela)}/mês. Com isso, suas faturas dos
                  próximos {totalParcelas} {totalParcelas === 1 ? 'mês' : 'meses'} terão um
                  acréscimo comprometido.
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {mostrarSwitchesConta ? (
          <View style={styles.switchesCard}>
            <SwitchRow
              label={tipo === 'DESPESA' ? 'Já está pago?' : 'Já foi recebido?'}
              value={statusPago}
              onValueChange={setStatusPago}
            />
            <View style={styles.divisor} />
            <SwitchRow
              label={tipo === 'DESPESA' ? 'Conta fixa mensal?' : 'Receita fixa mensal?'}
              value={fixa}
              onValueChange={setFixa}
              hint={fixa ? 'Replicado automaticamente nos meses seguintes.' : undefined}
            />
          </View>
        ) : null}

        {ehParceladaExistente ? (
          <View style={styles.switchesCard}>
            <SwitchRow label="Parcela paga?" value={statusPago} onValueChange={setStatusPago} />
          </View>
        ) : null}

        <ActionButton
          form
          label={salvando ? 'Salvando...' : isEditMode ? 'Salvar Alterações' : 'Salvar Lançamento'}
          onPress={handleSalvar}
          disabled={salvando || carregando}
        />

        {isEditMode ? (
          <ActionButton
            label="Excluir Lançamento"
            icone="trash-outline"
            variant="destructive"
            onPress={handleExcluir}
          />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: component.form.paddingHorizontal,
    gap: component.form.fieldGap,
  },
  valorBox: { gap: component.form.labelGap },
  field: { gap: component.form.labelGap },
  label: { ...typography.label, color: colors.text },
  dateBtn: {
    ...fieldSurface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dateFocused: {
    borderColor: component.field.focusBorder,
    borderWidth: component.field.focusBorderWidth,
  },
  datePressed: { backgroundColor: colors.primaryLight },
  disabledBox: { backgroundColor: component.field.disabledBg },
  dateText: {
    ...typography.body,
    color: colors.text,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  parcelasCard: {
    ...cardSurface,
    padding: spacing.lg,
    gap: spacing.md,
  },
  parcelasHeader: {
    flexWrap: 'wrap',
    gap: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepTarget: iconTarget,
  stepBtn: {
    width: component.stepper.visualSize,
    height: component.stepper.visualSize,
    borderRadius: radius.sm,
    backgroundColor: component.stepper.minusBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPlus: { backgroundColor: component.stepper.plusBg },
  stepValue: {
    ...typography.cardValue,
    color: colors.text,
    minWidth: 34,
    textAlign: 'center',
  },
  parcelasChips: {
    flexDirection: 'row',
  },
  simuladorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: component.callout.info.background,
    borderRadius: component.callout.radius,
    padding: component.callout.padding,
  },
  simuladorText: {
    ...typography.secondary,
    color: colors.primary,
    flex: 1,
  },
  switchesCard: {
    ...cardSurface,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  divisor: {
    height: 1,
    backgroundColor: colors.border,
  },
});
