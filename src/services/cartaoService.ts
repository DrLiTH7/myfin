import { getDb } from '@/src/database/db';
import { mapConta, mapValor } from '@/src/database/mappers';
import {
  ContaCartao,
  ContaCartaoRow,
  FaturaCartao,
  StatusFatura,
  TipoConta,
  TransacaoDetalhada,
  TransacaoDetalhadaRow,
} from '@/src/types/finance';
import { fromCents, toCents } from '@/src/utils/money';

export interface ContaCartaoInput {
  nome: string;
  tipo: TipoConta;
  limite?: number;
  dia_fechamento?: number | null;
  dia_vencimento?: number | null;
  cor?: string;
}

function validarEPrepararConta(input: ContaCartaoInput) {
  const nome = input.nome.trim();
  if (!nome) {
    throw new Error('Informe o nome da conta ou cartão.');
  }

  const cor = input.cor ?? '#2563EB';

  if (input.tipo === 'CARTAO') {
    const limite = input.limite ?? 0;
    const fechamento = input.dia_fechamento;
    const vencimento = input.dia_vencimento;

    if (!Number.isFinite(limite) || limite < 0) {
      throw new Error('O limite do cartão deve ser maior ou igual a zero.');
    }
    if (!Number.isInteger(fechamento) || fechamento! < 1 || fechamento! > 31) {
      throw new Error('Informe um dia de fechamento válido (1 a 31).');
    }
    if (!Number.isInteger(vencimento) || vencimento! < 1 || vencimento! > 31) {
      throw new Error('Informe um dia de vencimento válido (1 a 31).');
    }

    return {
      nome,
      tipo: input.tipo,
      limite_centavos: toCents(limite),
      dia_fechamento: fechamento!,
      dia_vencimento: vencimento!,
      cor,
    };
  }

  return {
    nome,
    tipo: input.tipo,
    limite_centavos: 0,
    dia_fechamento: null,
    dia_vencimento: null,
    cor,
  };
}

export async function listarContas(tipos?: TipoConta[]): Promise<ContaCartao[]> {
  const db = await getDb();
  const rows =
    tipos && tipos.length > 0
      ? await db.getAllAsync<ContaCartaoRow>(
          `SELECT * FROM contas_cartoes WHERE tipo IN (${tipos
            .map(() => '?')
            .join(', ')}) ORDER BY tipo ASC, nome ASC;`,
          tipos
        )
      : await db.getAllAsync<ContaCartaoRow>(
          'SELECT * FROM contas_cartoes ORDER BY tipo ASC, nome ASC;'
        );

  return rows.map(mapConta);
}

export async function obterConta(id: number): Promise<ContaCartao | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<ContaCartaoRow>(
    'SELECT * FROM contas_cartoes WHERE id = ?;',
    [id]
  );
  return row ? mapConta(row) : null;
}

export async function criarConta(input: ContaCartaoInput): Promise<number> {
  const dados = validarEPrepararConta(input);
  const db = await getDb();
  const res = await db.runAsync(
    `INSERT INTO contas_cartoes (nome, tipo, limite_centavos, dia_fechamento, dia_vencimento, cor)
     VALUES (?, ?, ?, ?, ?, ?);`,
    [
      dados.nome,
      dados.tipo,
      dados.limite_centavos,
      dados.dia_fechamento,
      dados.dia_vencimento,
      dados.cor,
    ]
  );
  return res.lastInsertRowId;
}

export async function atualizarConta(id: number, input: ContaCartaoInput): Promise<void> {
  const dados = validarEPrepararConta(input);
  const db = await getDb();
  await db.runAsync(
    `UPDATE contas_cartoes
     SET nome = ?, tipo = ?, limite_centavos = ?, dia_fechamento = ?, dia_vencimento = ?, cor = ?
     WHERE id = ?;`,
    [
      dados.nome,
      dados.tipo,
      dados.limite_centavos,
      dados.dia_fechamento,
      dados.dia_vencimento,
      dados.cor,
      id,
    ]
  );
}

export async function excluirConta(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM contas_cartoes WHERE id = ?;', [id]);
}

interface FaturaAggRow {
  id_conta_cartao: number;
  total_mes_centavos: number | null;
  total_pendente_centavos: number | null;
  qtd_itens: number;
}

interface LimiteAggRow {
  id_conta_cartao: number;
  limite_utilizado_centavos: number | null;
}

export async function obterFaturasDoMes(mes: string): Promise<FaturaCartao[]> {
  const db = await getDb();
  const cartoes = await listarContas(['CARTAO']);
  if (cartoes.length === 0) return [];

  const faturasRows = await db.getAllAsync<FaturaAggRow>(
    `SELECT
       id_conta_cartao,
       SUM(valor_centavos) as total_mes_centavos,
       SUM(CASE WHEN status_pago = 0 THEN valor_centavos ELSE 0 END) as total_pendente_centavos,
       COUNT(*) as qtd_itens
     FROM transacoes
     WHERE mes_referencia = ? AND tipo = 'DESPESA'
     GROUP BY id_conta_cartao;`,
    [mes]
  );

  // Limite utilizado = soma de DESPESAs com status_pago = 0 em TODOS os meses
  const limitesRows = await db.getAllAsync<LimiteAggRow>(
    `SELECT
       id_conta_cartao,
       SUM(valor_centavos) as limite_utilizado_centavos
     FROM transacoes
     WHERE tipo = 'DESPESA' AND status_pago = 0
     GROUP BY id_conta_cartao;`
  );

  const faturaMap = new Map(faturasRows.map((r) => [r.id_conta_cartao, r]));
  const limiteMap = new Map(limitesRows.map((r) => [r.id_conta_cartao, r]));

  return cartoes.map((cartao) => {
    const fatura = faturaMap.get(cartao.id);
    const limiteRow = limiteMap.get(cartao.id);

    const totalCentavos = fatura?.total_mes_centavos ?? 0;
    const totalPendenteCentavos = fatura?.total_pendente_centavos ?? 0;
    const qtdItens = fatura?.qtd_itens ?? 0;
    const limiteUtilizadoCentavos = limiteRow?.limite_utilizado_centavos ?? 0;

    let status: StatusFatura = 'VAZIA';
    if (qtdItens > 0) {
      status = totalPendenteCentavos > 0 ? 'ABERTA' : 'PAGA';
    }

    return {
      cartao,
      mes,
      total: fromCents(totalCentavos),
      totalPendente: fromCents(totalPendenteCentavos),
      qtdItens,
      status,
      limiteUtilizado: fromCents(limiteUtilizadoCentavos),
    };
  });
}

export async function listarItensFatura(
  idCartao: number,
  mes: string
): Promise<TransacaoDetalhada[]> {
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
     WHERE t.id_conta_cartao = ? AND t.mes_referencia = ? AND t.tipo = 'DESPESA'
     ORDER BY t.data_compra DESC, t.id DESC;`,
    [idCartao, mes]
  );
  return rows.map(mapValor);
}

export async function pagarFatura(idCartao: number, mes: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE transacoes SET status_pago = 1 WHERE id_conta_cartao = ? AND mes_referencia = ?;',
    [idCartao, mes]
  );
}
