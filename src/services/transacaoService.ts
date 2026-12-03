import { getDb } from '@/src/database/db';
import { mapValor } from '@/src/database/mappers';
import { obterConta } from '@/src/services/cartaoService';
import {
  DespesaCategoria,
  FiltroExtrato,
  NovaTransacaoInput,
  ProjecaoMes,
  ResumoMes,
  TransacaoDetalhada,
  TransacaoDetalhadaRow,
  TransacaoRow,
} from '@/src/types/finance';
import {
  addMeses,
  ajustarDataParaMes,
  calcularDiaRecorrencia,
  calcularMesPrimeiraParcela,
  gerarIdGrupo,
  gerarIdRecorrencia,
  mesDeData,
  montarDataRecorrencia,
} from '@/src/utils/dateLogic';
import { dividirEmParcelasCentavos, fromCents, toCents } from '@/src/utils/money';

let filaGarantiaFixas: Promise<unknown> = Promise.resolve();

export async function criarTransacao(input: NovaTransacaoInput): Promise<void> {
  const descricao = input.descricao.trim();
  if (!descricao) {
    throw new Error('Informe a descrição do lançamento.');
  }
  if (!Number.isFinite(input.valorTotal) || input.valorTotal <= 0) {
    throw new Error('O valor deve ser maior que zero.');
  }
  const totalCentavos = toCents(input.valorTotal);
  if (totalCentavos <= 0) {
    throw new Error('O valor deve ser maior que zero.');
  }
  if (
    !Number.isInteger(input.total_parcelas) ||
    input.total_parcelas < 1 ||
    input.total_parcelas > 24
  ) {
    throw new Error('O número de parcelas deve estar entre 1 e 24.');
  }

  const conta = await obterConta(input.id_conta_cartao);
  if (!conta) {
    throw new Error('Conta ou cartão selecionado não foi encontrado.');
  }

  if (input.tipo !== 'DESPESA' && conta.tipo === 'CARTAO') {
    throw new Error('Receitas devem ser vinculadas a uma conta corrente ou carteira.');
  }

  const db = await getDb();

  if (conta.tipo === 'CARTAO' && input.tipo === 'DESPESA') {
    const primeiroMes = calcularMesPrimeiraParcela(
      input.data_compra,
      conta.dia_fechamento ?? 1
    );
    const valoresParcelasCentavos = dividirEmParcelasCentavos(
      totalCentavos,
      input.total_parcelas
    );
    const idGrupo = gerarIdGrupo();

    await db.withTransactionAsync(async () => {
      for (let i = 0; i < valoresParcelasCentavos.length; i++) {
        const parcelaNum = i + 1;
        const mesRef = addMeses(primeiroMes, i);
        await db.runAsync(
          `INSERT INTO transacoes (
             descricao, valor_centavos, data_compra, mes_referencia, tipo,
             status_pago, fixa, id_conta_cartao, id_categoria,
             parcela_atual, total_parcelas, id_grupo_parcela, id_recorrencia
           ) VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?, ?, NULL);`,
          [
            descricao,
            valoresParcelasCentavos[i],
            input.data_compra,
            mesRef,
            input.tipo,
            input.id_conta_cartao,
            input.id_categoria,
            parcelaNum,
            input.total_parcelas,
            idGrupo,
          ]
        );
      }
    });
    return;
  }

  const mesRef = mesDeData(input.data_compra);
  const idRecorrencia = input.fixa === 1 ? gerarIdRecorrencia() : null;

  await db.runAsync(
    `INSERT INTO transacoes (
       descricao, valor_centavos, data_compra, mes_referencia, tipo,
       status_pago, fixa, id_conta_cartao, id_categoria,
       parcela_atual, total_parcelas, id_grupo_parcela, id_recorrencia
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, NULL, ?);`,
    [
      descricao,
      totalCentavos,
      input.data_compra,
      mesRef,
      input.tipo,
      input.status_pago,
      input.fixa,
      input.id_conta_cartao,
      input.id_categoria,
      idRecorrencia,
    ]
  );
}

export interface AtualizarTransacaoCampos {
  descricao: string;
  valor: number;
  id_categoria: number | null;
  status_pago: 0 | 1;
  fixa: 0 | 1;
  data_compra?: string;
  id_conta_cartao?: number;
}

export async function atualizarTransacao(
  id: number,
  campos: AtualizarTransacaoCampos,
  opcoes?: { aplicarEmFuturos?: boolean }
): Promise<void> {
  const descricao = campos.descricao.trim();
  if (!descricao) {
    throw new Error('Informe a descrição do lançamento.');
  }
  if (!Number.isFinite(campos.valor) || campos.valor <= 0) {
    throw new Error('O valor deve ser maior que zero.');
  }
  const valorCentavos = toCents(campos.valor);
  if (valorCentavos <= 0) {
    throw new Error('O valor deve ser maior que zero.');
  }

  const atual = await obterTransacao(id);
  if (!atual) {
    throw new Error('Transação não encontrada.');
  }

  const db = await getDb();

  if (atual.total_parcelas > 1) {
    await db.runAsync(
      `UPDATE transacoes
       SET descricao = ?, valor_centavos = ?, id_categoria = ?, status_pago = ?
       WHERE id = ?;`,
      [descricao, valorCentavos, campos.id_categoria, campos.status_pago, id]
    );
    return;
  }

  const novaData = campos.data_compra ?? atual.data_compra;
  const novaContaId = campos.id_conta_cartao ?? atual.id_conta_cartao;
  const conta = await obterConta(novaContaId);
  if (!conta) {
    throw new Error('Conta ou cartão selecionado não foi encontrado.');
  }

  if (atual.tipo !== 'DESPESA' && conta.tipo === 'CARTAO') {
    throw new Error('Receitas devem ser vinculadas a uma conta corrente ou carteira.');
  }

  const novoMesRef =
    conta.tipo === 'CARTAO'
      ? calcularMesPrimeiraParcela(novaData, conta.dia_fechamento ?? 1)
      : mesDeData(novaData);
  const novaFixa: 0 | 1 = conta.tipo === 'CARTAO' ? 0 : campos.fixa;

  let novoIdRecorrencia: string | null = null;
  if (conta.tipo !== 'CARTAO') {
    if (novaFixa === 1) {
      novoIdRecorrencia = atual.id_recorrencia ?? gerarIdRecorrencia();
    } else {
      novoIdRecorrencia = atual.id_recorrencia;
    }
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE transacoes
       SET descricao = ?, valor_centavos = ?, data_compra = ?, mes_referencia = ?,
           id_conta_cartao = ?, id_categoria = ?, status_pago = ?, fixa = ?, id_recorrencia = ?
       WHERE id = ?;`,
      [
        descricao,
        valorCentavos,
        novaData,
        novoMesRef,
        novaContaId,
        campos.id_categoria,
        campos.status_pago,
        novaFixa,
        novoIdRecorrencia,
        id,
      ]
    );

    if (atual.fixa === 1 && novaFixa === 0 && atual.id_recorrencia) {
      await db.runAsync(
        `DELETE FROM transacoes
         WHERE id_recorrencia = ? AND mes_referencia > ? AND status_pago = 0;`,
        [atual.id_recorrencia, atual.mes_referencia]
      );
    }

    if (novaFixa === 1 && novoIdRecorrencia) {
      await db.runAsync(
        `DELETE FROM recorrencias_ignoradas
         WHERE id_recorrencia = ? AND encerrar_futuros = 1 AND mes_referencia >= ?;`,
        [novoIdRecorrencia, novoMesRef]
      );

      if (opcoes?.aplicarEmFuturos) {
        const futuras = await db.getAllAsync<{ id: number; mes_referencia: string }>(
          `SELECT id, mes_referencia FROM transacoes
           WHERE id_recorrencia = ? AND mes_referencia > ? AND status_pago = 0;`,
          [novoIdRecorrencia, novoMesRef]
        );
        for (const f of futuras) {
          const dataAjustada = ajustarDataParaMes(novaData, f.mes_referencia);
          await db.runAsync(
            `UPDATE transacoes
             SET descricao = ?, valor_centavos = ?, data_compra = ?,
                 id_conta_cartao = ?, id_categoria = ?
             WHERE id = ?;`,
            [
              descricao,
              valorCentavos,
              dataAjustada,
              novaContaId,
              campos.id_categoria,
              f.id,
            ]
          );
        }
      }
    }
  });
}

export async function excluirTransacao(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM transacoes WHERE id = ?;', [id]);
}

export async function excluirOcorrenciaFixa(
  id: number,
  encerrarFuturos: boolean
): Promise<void> {
  const atual = await obterTransacao(id);
  if (!atual) return;

  if (!atual.id_recorrencia) {
    await excluirTransacao(id);
    return;
  }

  const idRec = atual.id_recorrencia;
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM transacoes WHERE id = ?;', [id]);
    await db.runAsync(
      `INSERT OR REPLACE INTO recorrencias_ignoradas (id_recorrencia, mes_referencia, encerrar_futuros)
       VALUES (?, ?, ?);`,
      [idRec, atual.mes_referencia, encerrarFuturos ? 1 : 0]
    );
    if (encerrarFuturos) {
      await db.runAsync(
        `DELETE FROM transacoes
         WHERE id_recorrencia = ? AND mes_referencia > ? AND status_pago = 0;`,
        [idRec, atual.mes_referencia]
      );
    }
  });
}

export async function contarOcorrenciasFuturasFixas(
  idRecorrencia: string,
  mesAtualRef: string
): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COUNT(*) as total FROM transacoes
     WHERE id_recorrencia = ? AND mes_referencia > ? AND status_pago = 0;`,
    [idRecorrencia, mesAtualRef]
  );
  return row?.total ?? 0;
}

export async function excluirGrupoParcelas(idGrupo: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM transacoes WHERE id_grupo_parcela = ?;', [idGrupo]);
}

export async function alternarStatus(id: number): Promise<0 | 1> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ status_pago: 0 | 1 }>(
    'SELECT status_pago FROM transacoes WHERE id = ?;',
    [id]
  );
  if (!row) {
    throw new Error('Transação não encontrada.');
  }
  const novoStatus: 0 | 1 = row.status_pago === 1 ? 0 : 1;
  await db.runAsync('UPDATE transacoes SET status_pago = ? WHERE id = ?;', [novoStatus, id]);
  return novoStatus;
}

export async function obterTransacao(id: number): Promise<TransacaoDetalhada | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<TransacaoDetalhadaRow>(
    `SELECT
       t.*,
       c.nome as conta_nome,
       c.tipo as conta_tipo,
       c.cor as conta_cor,
       cat.nome as categoria_nome,
       cat.icone as categoria_icone,
       cat.cor as categoria_cor
     FROM transacoes t
     INNER JOIN contas_cartoes c ON c.id = t.id_conta_cartao
     LEFT JOIN categorias cat ON cat.id = t.id_categoria
     WHERE t.id = ?;`,
    [id]
  );
  return row ? mapValor(row) : null;
}

export async function listarTransacoesDoMes(
  mes: string,
  filtro: FiltroExtrato = 'TODOS'
): Promise<TransacaoDetalhada[]> {
  const db = await getDb();
  let condicaoFiltro = '';
  switch (filtro) {
    case 'RECEITAS':
      condicaoFiltro = "AND t.tipo != 'DESPESA'";
      break;
    case 'DESPESAS':
      condicaoFiltro = "AND t.tipo = 'DESPESA'";
      break;
    case 'PENDENTES':
      condicaoFiltro = 'AND t.status_pago = 0';
      break;
    default:
      condicaoFiltro = '';
  }

  const rows = await db.getAllAsync<TransacaoDetalhadaRow>(
    `SELECT
       t.*,
       c.nome as conta_nome,
       c.tipo as conta_tipo,
       c.cor as conta_cor,
       cat.nome as categoria_nome,
       cat.icone as categoria_icone,
       cat.cor as categoria_cor
     FROM transacoes t
     INNER JOIN contas_cartoes c ON c.id = t.id_conta_cartao
     LEFT JOIN categorias cat ON cat.id = t.id_categoria
     WHERE t.mes_referencia = ? ${condicaoFiltro}
     ORDER BY t.data_compra DESC, t.id DESC;`,
    [mes]
  );

  return rows.map(mapValor);
}

export async function listarPendentesDiretas(mes: string): Promise<TransacaoDetalhada[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<TransacaoDetalhadaRow>(
    `SELECT
       t.*,
       c.nome as conta_nome,
       c.tipo as conta_tipo,
       c.cor as conta_cor,
       cat.nome as categoria_nome,
       cat.icone as categoria_icone,
       cat.cor as categoria_cor
     FROM transacoes t
     INNER JOIN contas_cartoes c ON c.id = t.id_conta_cartao
     LEFT JOIN categorias cat ON cat.id = t.id_categoria
     WHERE t.mes_referencia = ?
       AND t.tipo = 'DESPESA'
       AND t.status_pago = 0
       AND c.tipo != 'CARTAO'
     ORDER BY t.data_compra ASC, t.id ASC;`,
    [mes]
  );

  return rows.map(mapValor);
}

async function executarGarantirFixasNoMes(mesAlvo: string): Promise<number> {
  const db = await getDb();
  let inseridas = 0;

  await db.withTransactionAsync(async () => {
    const seriesAnteriores = await db.getAllAsync<{ id_recorrencia: string }>(
      `SELECT DISTINCT id_recorrencia
       FROM transacoes
       WHERE id_recorrencia IS NOT NULL AND mes_referencia < ?;`,
      [mesAlvo]
    );

    if (seriesAnteriores.length === 0) return;

    const existentesRows = await db.getAllAsync<{ id_recorrencia: string }>(
      `SELECT DISTINCT id_recorrencia
       FROM transacoes
       WHERE mes_referencia = ? AND id_recorrencia IS NOT NULL;`,
      [mesAlvo]
    );
    const existentesNoMes = new Set(existentesRows.map((r) => r.id_recorrencia));

    const bloqueadasRows = await db.getAllAsync<{ id_recorrencia: string }>(
      `SELECT DISTINCT id_recorrencia
       FROM recorrencias_ignoradas
       WHERE mes_referencia = ? OR (encerrar_futuros = 1 AND mes_referencia <= ?);`,
      [mesAlvo, mesAlvo]
    );
    const bloqueadas = new Set(bloqueadasRows.map((r) => r.id_recorrencia));

    for (const { id_recorrencia: idRec } of seriesAnteriores) {
      if (existentesNoMes.has(idRec) || bloqueadas.has(idRec)) continue;

      const origem = await db.getFirstAsync<TransacaoRow>(
        `SELECT * FROM transacoes
         WHERE id_recorrencia = ? AND mes_referencia < ?
         ORDER BY mes_referencia DESC, id DESC
         LIMIT 1;`,
        [idRec, mesAlvo]
      );

      if (!origem || origem.fixa !== 1) continue;

      const datasSerieRows = await db.getAllAsync<{ data_compra: string }>(
        `SELECT data_compra FROM transacoes
         WHERE id_recorrencia = ? AND mes_referencia < ?;`,
        [idRec, mesAlvo]
      );
      const diaPreferencial = calcularDiaRecorrencia(
        origem.data_compra,
        datasSerieRows.map((d) => d.data_compra)
      );
      const novaData = montarDataRecorrencia(diaPreferencial, mesAlvo);

      await db.runAsync(
        `INSERT INTO transacoes (
           descricao, valor_centavos, data_compra, mes_referencia, tipo,
           status_pago, fixa, id_conta_cartao, id_categoria,
           parcela_atual, total_parcelas, id_grupo_parcela, id_recorrencia
         ) VALUES (?, ?, ?, ?, ?, 0, 1, ?, ?, 1, 1, NULL, ?);`,
        [
          origem.descricao,
          origem.valor_centavos,
          novaData,
          mesAlvo,
          origem.tipo,
          origem.id_conta_cartao,
          origem.id_categoria,
          idRec,
        ]
      );
      existentesNoMes.add(idRec);
      inseridas++;
    }
  });

  return inseridas;
}

/**
 * Replica automaticamente receitas e contas fixas (fixa = 1) de meses anteriores
 * para o mês alvo, respeitando exclusões pontuais e recorrências encerradas.
 */
export function garantirFixasNoMes(mesAlvo: string): Promise<number> {
  const proxima = filaGarantiaFixas.then(() => executarGarantirFixasNoMes(mesAlvo));
  filaGarantiaFixas = proxima.catch(() => {});
  return proxima;
}

export async function clonarFixasMesAnterior(mes: string): Promise<number> {
  const db = await getDb();
  await db.runAsync(
    'DELETE FROM recorrencias_ignoradas WHERE mes_referencia = ? AND encerrar_futuros = 0;',
    [mes]
  );
  return garantirFixasNoMes(mes);
}

interface ResumoRow {
  receita_fixa_centavos: number | null;
  renda_extra_centavos: number | null;
  despesas_diretas_centavos: number | null;
  faturas_cartoes_centavos: number | null;
  total_pago_centavos: number | null;
  total_pendente_centavos: number | null;
}

export async function calcularResumoMes(mes: string): Promise<ResumoMes> {
  const db = await getDb();
  const row = await db.getFirstAsync<ResumoRow>(
    `SELECT
       SUM(CASE WHEN t.tipo = 'RECEITA_FIXA' THEN t.valor_centavos ELSE 0 END) as receita_fixa_centavos,
       SUM(CASE WHEN t.tipo = 'RENDA_EXTRA' THEN t.valor_centavos ELSE 0 END) as renda_extra_centavos,
       SUM(CASE WHEN t.tipo = 'DESPESA' AND c.tipo != 'CARTAO' THEN t.valor_centavos ELSE 0 END) as despesas_diretas_centavos,
       SUM(CASE WHEN t.tipo = 'DESPESA' AND c.tipo = 'CARTAO' THEN t.valor_centavos ELSE 0 END) as faturas_cartoes_centavos,
       SUM(CASE WHEN t.tipo = 'DESPESA' AND t.status_pago = 1 THEN t.valor_centavos ELSE 0 END) as total_pago_centavos,
       SUM(CASE WHEN t.tipo = 'DESPESA' AND t.status_pago = 0 THEN t.valor_centavos ELSE 0 END) as total_pendente_centavos
     FROM transacoes t
     INNER JOIN contas_cartoes c ON c.id = t.id_conta_cartao
     WHERE t.mes_referencia = ?;`,
    [mes]
  );

  const receitaFixaC = row?.receita_fixa_centavos ?? 0;
  const rendaExtraC = row?.renda_extra_centavos ?? 0;
  const despesasDiretasC = row?.despesas_diretas_centavos ?? 0;
  const faturasCartoesC = row?.faturas_cartoes_centavos ?? 0;
  const totalPagoC = row?.total_pago_centavos ?? 0;
  const totalPendenteC = row?.total_pendente_centavos ?? 0;

  const receitaTotalC = receitaFixaC + rendaExtraC;
  const despesasTotalC = despesasDiretasC + faturasCartoesC;
  const saldoLivreC = receitaTotalC - despesasTotalC;

  return {
    receitaFixa: fromCents(receitaFixaC),
    rendaExtra: fromCents(rendaExtraC),
    receitaTotal: fromCents(receitaTotalC),
    despesasDiretas: fromCents(despesasDiretasC),
    faturasCartoes: fromCents(faturasCartoesC),
    despesasTotal: fromCents(despesasTotalC),
    saldoLivre: fromCents(saldoLivreC),
    totalPago: fromCents(totalPagoC),
    totalPendente: fromCents(totalPendenteC),
  };
}

interface CategoriaAggRow {
  id_categoria: number | null;
  nome: string | null;
  cor: string | null;
  icone: string | null;
  total_centavos: number | null;
}

export async function obterDespesasPorCategoria(mes: string): Promise<DespesaCategoria[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<CategoriaAggRow>(
    `SELECT
       t.id_categoria,
       cat.nome,
       cat.cor,
       cat.icone,
       SUM(t.valor_centavos) as total_centavos
     FROM transacoes t
     LEFT JOIN categorias cat ON cat.id = t.id_categoria
     WHERE t.mes_referencia = ? AND t.tipo = 'DESPESA'
     GROUP BY t.id_categoria
     ORDER BY total_centavos DESC;`,
    [mes]
  );

  const totalCentavos = rows.reduce((acc, r) => acc + (r.total_centavos ?? 0), 0);
  if (totalCentavos === 0) return [];

  return rows.map((r) => {
    const centavos = r.total_centavos ?? 0;
    return {
      id_categoria: r.id_categoria,
      nome: r.nome ?? 'Sem categoria',
      cor: r.cor ?? '#64748B',
      icone: r.icone ?? 'pricetag-outline',
      total: fromCents(centavos),
      percentual: Math.round((centavos / totalCentavos) * 1000) / 10,
    };
  });
}

interface ProjecaoRow {
  cartoes_centavos: number | null;
  fixas_centavos: number | null;
  qtd_fixas: number;
}

export async function obterProjecao(mesBase: string, quantidadeMeses = 6): Promise<ProjecaoMes[]> {
  const db = await getDb();

  const fixasBaseRow = await db.getFirstAsync<{ fixas_centavos: number | null }>(
    `SELECT
       SUM(t.valor_centavos) as fixas_centavos
     FROM transacoes t
     INNER JOIN contas_cartoes c ON c.id = t.id_conta_cartao
     WHERE t.mes_referencia = ?
       AND t.tipo = 'DESPESA'
       AND t.fixa = 1
       AND c.tipo != 'CARTAO';`,
    [mesBase]
  );
  const fixasBaseCentavos = fixasBaseRow?.fixas_centavos ?? 0;

  const resultado: ProjecaoMes[] = [];
  for (let i = 1; i <= quantidadeMeses; i++) {
    const mes = addMeses(mesBase, i);
    const row = await db.getFirstAsync<ProjecaoRow>(
      `SELECT
         SUM(CASE WHEN c.tipo = 'CARTAO' THEN t.valor_centavos ELSE 0 END) as cartoes_centavos,
         SUM(CASE WHEN c.tipo != 'CARTAO' AND t.fixa = 1 THEN t.valor_centavos ELSE 0 END) as fixas_centavos,
         SUM(CASE WHEN c.tipo != 'CARTAO' AND t.fixa = 1 THEN 1 ELSE 0 END) as qtd_fixas
       FROM transacoes t
       INNER JOIN contas_cartoes c ON c.id = t.id_conta_cartao
       WHERE t.mes_referencia = ? AND t.tipo = 'DESPESA';`,
      [mes]
    );

    const cartoesCentavos = row?.cartoes_centavos ?? 0;
    const qtdFixas = row?.qtd_fixas ?? 0;
    const fixasEstimadas = qtdFixas === 0 && fixasBaseCentavos > 0;
    const fixasCentavos =
      qtdFixas > 0 ? (row?.fixas_centavos ?? 0) : fixasBaseCentavos;

    resultado.push({
      mes,
      cartoes: fromCents(cartoesCentavos),
      fixas: fromCents(fixasCentavos),
      fixasEstimadas,
    });
  }

  return resultado;
}
