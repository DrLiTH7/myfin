import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionButton } from '@/src/components/ActionButton';
import { FocusableTouchable } from '@/src/components/FocusableTouchable';
import { SegmentedControl } from '@/src/components/SegmentedControl';
import { TextField } from '@/src/components/TextField';
import { useFinance } from '@/src/context/FinanceContext';
import {
  atualizarConta,
  criarConta,
  excluirConta,
  obterConta,
} from '@/src/services/cartaoService';
import { PALETA_CORES, colors, component, radius, spacing, typography } from '@/src/theme/theme';
import { TipoConta } from '@/src/types/finance';
import { mostrarErro, mostrarToast } from '@/src/utils/feedback';
import {
  centavosDigitadosParaValor,
  formatBRL,
  valorParaCentavosDigitados,
} from '@/src/utils/formatters';

const OPCOES_TIPO: { label: string; value: TipoConta }[] = [
  { label: 'Conta Corrente', value: 'CORRENTE' },
  { label: 'Carteira', value: 'CARTEIRA' },
  { label: 'Cartão', value: 'CARTAO' },
];

const colorPicker = component.colorPicker;
const colorLabels = ['Azul', 'Roxo', 'Rosa', 'Vermelho', 'Laranja', 'Verde', 'Turquesa', 'Grafite'];

function swatchCheckColor(color: string) {
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const channel = parseInt(color.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = r * 0.2126 + g * 0.7152 + b * 0.0722;
  return 1.05 / (luminance + 0.05) >= 3 ? colors.white : colors.heading;
}

export default function ModalCartaoScreen() {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const stackDays = width < 340 || fontScale > 1.25;
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ id?: string }>();
  const { triggerRefresh } = useFinance();

  const editId = params.id ? Number(params.id) : null;
  const isEditMode = editId !== null && Number.isFinite(editId);

  const [salvando, setSalvando] = useState(false);
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<TipoConta>('CARTAO');
  const [digitosLimite, setDigitosLimite] = useState('');
  const [diaFechamento, setDiaFechamento] = useState('10');
  const [diaVencimento, setDiaVencimento] = useState('17');
  const [cor, setCor] = useState<string>(PALETA_CORES[0]);

  useEffect(() => {
    navigation.setOptions({
      title: isEditMode ? 'Editar Conta / Cartão' : 'Nova Conta / Cartão',
    });
  }, [isEditMode, navigation]);

  useEffect(() => {
    if (!isEditMode || !editId) return;
    let ativo = true;
    (async () => {
      try {
        const conta = await obterConta(editId);
        if (!ativo) return;
        if (!conta) {
          Alert.alert('Aviso', 'Conta ou cartão não encontrado.');
          router.back();
          return;
        }
        setNome(conta.nome);
        setTipo(conta.tipo);
        setDigitosLimite(valorParaCentavosDigitados(conta.limite));
        setDiaFechamento(conta.dia_fechamento ? String(conta.dia_fechamento) : '10');
        setDiaVencimento(conta.dia_vencimento ? String(conta.dia_vencimento) : '17');
        setCor(conta.cor);
      } catch (e) {
        mostrarErro('Erro ao carregar conta', e);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [editId, isEditMode, router]);

  const limiteValor = centavosDigitadosParaValor(digitosLimite);

  const handleSalvar = async () => {
    if (!nome.trim()) {
      Alert.alert('Validação', 'Informe o nome da conta ou cartão.');
      return;
    }

    const fechamento = parseInt(diaFechamento, 10);
    const vencimento = parseInt(diaVencimento, 10);

    if (tipo === 'CARTAO') {
      if (isNaN(fechamento) || fechamento < 1 || fechamento > 31) {
        Alert.alert('Validação', 'O dia de fechamento deve ser entre 1 e 31.');
        return;
      }
      if (isNaN(vencimento) || vencimento < 1 || vencimento > 31) {
        Alert.alert('Validação', 'O dia de vencimento deve ser entre 1 e 31.');
        return;
      }
    }

    setSalvando(true);
    try {
      const payload = {
        nome,
        tipo,
        limite: tipo === 'CARTAO' ? limiteValor : 0,
        dia_fechamento: tipo === 'CARTAO' ? fechamento : null,
        dia_vencimento: tipo === 'CARTAO' ? vencimento : null,
        cor,
      };

      if (isEditMode && editId) {
        await atualizarConta(editId, payload);
        mostrarToast('Atualizado com sucesso!');
      } else {
        await criarConta(payload);
        mostrarToast('Cadastrado com sucesso!');
      }
      triggerRefresh();
      router.back();
    } catch (e) {
      mostrarErro('Erro ao salvar', e);
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = () => {
    if (!editId) return;
    Alert.alert(
      'Excluir conta ou cartão',
      'Todas as transações desta conta serão excluídas. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirConta(editId);
              mostrarToast('Conta excluída.');
              triggerRefresh();
              router.back();
            } catch (e) {
              mostrarErro('Erro ao excluir', e);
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
        <View style={styles.field}>
          <Text style={styles.label}>Tipo</Text>
          <SegmentedControl
            options={OPCOES_TIPO}
            value={tipo}
            onChange={setTipo}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Nome</Text>
          <TextField
            accessibilityLabel="Nome"
            value={nome}
            onChangeText={setNome}
            placeholder={
              tipo === 'CARTAO' ? 'Ex: Nubank, Itaú Black...' : 'Ex: Banco do Brasil, Carteira...'
            }
          />
        </View>

        {tipo === 'CARTAO' ? (
          <>
            <View style={styles.field}>
              <Text style={styles.label}>Limite do Cartão</Text>
              <TextField
                accessibilityLabel="Limite do cartão"
                currency="compact"
                value={formatBRL(limiteValor)}
                onChangeText={(txt) => setDigitosLimite(txt.replace(/\D/g, '').slice(0, 12))}
                keyboardType="number-pad"
                placeholder="R$ 0,00"
              />
            </View>

            <View style={[styles.row, stackDays && styles.stacked]}>
              <View style={[styles.field, !stackDays && styles.half]}>
                <Text style={styles.label}>Dia de Fechamento</Text>
                <TextField
                  accessibilityLabel="Dia de fechamento"
                  value={diaFechamento}
                  onChangeText={(txt) => setDiaFechamento(txt.replace(/\D/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  placeholder="1 a 31"
                />
              </View>
              <View style={[styles.field, !stackDays && styles.half]}>
                <Text style={styles.label}>Dia de Vencimento</Text>
                <TextField
                  accessibilityLabel="Dia de vencimento"
                  value={diaVencimento}
                  onChangeText={(txt) => setDiaVencimento(txt.replace(/\D/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  placeholder="1 a 31"
                />
              </View>
            </View>
          </>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>Cor de Identificação</Text>
          <View style={styles.coresRow}>
            {PALETA_CORES.map((c, index) => {
              const selecionada = cor === c;
              return (
                <FocusableTouchable
                  key={c}
                  style={[styles.corTarget, selecionada && styles.corSelecionada]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selecionada }}
                  accessibilityLabel={colorLabels[index]}
                  onPress={() => setCor(c)}
                >
                  <View style={[styles.corCircle, { backgroundColor: c }]}>
                    {selecionada ? (
                      <Ionicons name="checkmark" size={colorPicker.checkSize} color={swatchCheckColor(c)} />
                    ) : null}
                  </View>
                </FocusableTouchable>
              );
            })}
          </View>
        </View>

        <ActionButton
          form
          label={salvando ? 'Salvando...' : isEditMode ? 'Salvar Alterações' : 'Cadastrar'}
          onPress={handleSalvar}
          disabled={salvando}
        />

        {isEditMode ? (
          <ActionButton
            label="Excluir Conta / Cartão"
            variant="destructive"
            icone="trash-outline"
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
  content: { padding: component.form.paddingHorizontal, gap: component.form.fieldGap },
  field: { gap: component.form.labelGap },
  label: { ...typography.label, color: colors.text },
  row: { flexDirection: 'row', gap: component.form.rowGap },
  stacked: { flexDirection: 'column' },
  half: { flex: 1, justifyContent: 'space-between' },
  coresRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: colorPicker.gap,
    maxWidth: colorPicker.columns * colorPicker.touchMin + (colorPicker.columns - 1) * colorPicker.gap,
  },
  corTarget: {
    width: colorPicker.touchMin,
    height: colorPicker.touchMin,
    borderWidth: colorPicker.selectionRingWidth,
    borderColor: 'transparent',
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corCircle: {
    width: colorPicker.swatchDiameter,
    height: colorPicker.swatchDiameter,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corSelecionada: { borderColor: colorPicker.ringColor },
});
