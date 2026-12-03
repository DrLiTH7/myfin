export const APP_ID_BACKUP = 'financas-domesticas';
export const VERSAO_SCHEMA_BACKUP = 3;

export interface BackupContaV3 {
  id: number;
  nome: string;
  tipo: 'CORRENTE' | 'CARTEIRA' | 'CARTAO';
  limite_centavos: number;
  dia_fechamento: number | null;
  dia_vencimento: number | null;
  cor: string;
}

export interface BackupCategoriaV3 {
  id: number;
  nome: string;
  tipo: 'RECEITA' | 'DESPESA';
  icone: string;
  cor: string;
}

export interface BackupTransacaoV3 {
  id: number;
  descricao: string;
  valor_centavos: number;
  data_compra: string;
  mes_referencia: string;
  tipo: 'RECEITA_FIXA' | 'RENDA_EXTRA' | 'DESPESA';
  status_pago: 0 | 1;
  fixa: 0 | 1;
  id_conta_cartao: number;
  id_categoria: number | null;
  parcela_atual: number;
  total_parcelas: number;
  id_grupo_parcela: string | null;
  id_recorrencia: string | null;
}

export interface BackupRecorrenciaIgnoradaV3 {
  id_recorrencia: string;
  mes_referencia: string;
  encerrar_futuros: 0 | 1;
}

export interface BackupV3 {
  app: 'financas-domesticas';
  versao_schema: 3;
  data_exportacao: string;
  dados: {
    contas_cartoes: BackupContaV3[];
    categorias: BackupCategoriaV3[];
    transacoes: BackupTransacaoV3[];
    recorrencias_ignoradas: BackupRecorrenciaIgnoradaV3[];
  };
}

export type ResultadoPreparoBackup =
  | { ok: true; backup: BackupV3; versaoOriginal: number }
  | { ok: false; erros: string[] };

const TIPOS_CONTA = new Set(['CORRENTE', 'CARTEIRA', 'CARTAO']);
const TIPOS_CATEGORIA = new Set(['RECEITA', 'DESPESA']);
const TIPOS_TRANSACAO = new Set(['RECEITA_FIXA', 'RENDA_EXTRA', 'DESPESA']);
const REGEX_DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_MES_ISO = /^\d{4}-\d{2}$/;

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function ehInteiroPositivo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0;
}

function ehInteiroNaoNegativo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0;
}

function ehDiaMes(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 1 && valor <= 31;
}

function ehTextoNaoVazio(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.trim().length > 0;
}

export function prepararBackup(obj: unknown): ResultadoPreparoBackup {
  if (!ehObjeto(obj)) {
    return { ok: false, erros: ['Estrutura de backup inválida.'] };
  }

  if (obj.app !== APP_ID_BACKUP) {
    return {
      ok: false,
      erros: ['Este arquivo não é um backup compatível com o aplicativo.'],
    };
  }

  const versao = obj.versao_schema;
  if (
    typeof versao !== 'number' ||
    !Number.isInteger(versao) ||
    versao < 1 ||
    versao > VERSAO_SCHEMA_BACKUP
  ) {
    return {
      ok: false,
      erros: ['Versão do schema do backup não suportada por esta versão do app.'],
    };
  }

  if (
    !ehObjeto(obj.dados) ||
    !Array.isArray(obj.dados.contas_cartoes) ||
    !Array.isArray(obj.dados.categorias) ||
    !Array.isArray(obj.dados.transacoes)
  ) {
    return {
      ok: false,
      erros: ['O arquivo de backup está incompleto ou corrompido.'],
    };
  }

  if (
    obj.dados.recorrencias_ignoradas !== undefined &&
    !Array.isArray(obj.dados.recorrencias_ignoradas)
  ) {
    return {
      ok: false,
      erros: ['O arquivo de backup está incompleto ou corrompido.'],
    };
  }

  const erros: string[] = [];
  const contasNormalizadas: BackupContaV3[] = [];
  const categoriasNormalizadas: BackupCategoriaV3[] = [];
  const transacoesNormalizadas: BackupTransacaoV3[] = [];
  const ignoradasNormalizadas: BackupRecorrenciaIgnoradaV3[] = [];

  const idsContas = new Set<number>();
  const idsCategorias = new Set<number>();
  const idsTransacoes = new Set<number>();

  // 1. Contas e Cartões
  obj.dados.contas_cartoes.forEach((raw, idx) => {
    const prefixo = `contas_cartoes[${idx}]`;
    if (!ehObjeto(raw)) {
      erros.push(`${prefixo}: registro inválido`);
      return;
    }

    let ok = true;

    if (!ehInteiroPositivo(raw.id) || idsContas.has(raw.id)) {
      erros.push(`${prefixo}: id inválido`);
      ok = false;
    } else {
      idsContas.add(raw.id);
    }

    if (!ehTextoNaoVazio(raw.nome)) {
      erros.push(`${prefixo}: nome inválido`);
      ok = false;
    }

    if (typeof raw.tipo !== 'string' || !TIPOS_CONTA.has(raw.tipo)) {
      erros.push(`${prefixo}: tipo inválido`);
      ok = false;
    }

    let limiteCentavos = 0;
    if (versao === 1) {
      if (raw.limite === undefined || raw.limite === null) {
        limiteCentavos = 0;
      } else if (
        typeof raw.limite !== 'number' ||
        !Number.isFinite(raw.limite) ||
        raw.limite < 0
      ) {
        erros.push(`${prefixo}: limite inválido`);
        ok = false;
      } else {
        limiteCentavos = Math.round(raw.limite * 100);
      }
    } else {
      if (!ehInteiroNaoNegativo(raw.limite_centavos)) {
        erros.push(`${prefixo}: limite_centavos inválido`);
        ok = false;
      } else {
        limiteCentavos = raw.limite_centavos;
      }
    }

    let diaFechamento: number | null = null;
    let diaVencimento: number | null = null;
    if (raw.tipo === 'CARTAO') {
      if (!ehDiaMes(raw.dia_fechamento)) {
        erros.push(`${prefixo}: dia_fechamento inválido`);
        ok = false;
      } else {
        diaFechamento = raw.dia_fechamento;
      }
      if (!ehDiaMes(raw.dia_vencimento)) {
        erros.push(`${prefixo}: dia_vencimento inválido`);
        ok = false;
      } else {
        diaVencimento = raw.dia_vencimento;
      }
    }

    let cor = '#2563EB';
    if (raw.cor !== undefined && raw.cor !== null) {
      if (typeof raw.cor !== 'string') {
        erros.push(`${prefixo}: cor inválido`);
        ok = false;
      } else if (raw.cor.trim().length > 0) {
        cor = raw.cor;
      }
    }

    if (ok) {
      contasNormalizadas.push({
        id: raw.id as number,
        nome: (raw.nome as string).trim(),
        tipo: raw.tipo as BackupContaV3['tipo'],
        limite_centavos: limiteCentavos,
        dia_fechamento: diaFechamento,
        dia_vencimento: diaVencimento,
        cor,
      });
    }
  });

  // 2. Categorias
  obj.dados.categorias.forEach((raw, idx) => {
    const prefixo = `categorias[${idx}]`;
    if (!ehObjeto(raw)) {
      erros.push(`${prefixo}: registro inválido`);
      return;
    }

    let ok = true;

    if (!ehInteiroPositivo(raw.id) || idsCategorias.has(raw.id)) {
      erros.push(`${prefixo}: id inválido`);
      ok = false;
    } else {
      idsCategorias.add(raw.id);
    }

    if (!ehTextoNaoVazio(raw.nome)) {
      erros.push(`${prefixo}: nome inválido`);
      ok = false;
    }

    if (typeof raw.tipo !== 'string' || !TIPOS_CATEGORIA.has(raw.tipo)) {
      erros.push(`${prefixo}: tipo inválido`);
      ok = false;
    }

    let icone = 'pricetag-outline';
    if (raw.icone !== undefined && raw.icone !== null) {
      if (typeof raw.icone !== 'string') {
        erros.push(`${prefixo}: icone inválido`);
        ok = false;
      } else if (raw.icone.trim().length > 0) {
        icone = raw.icone;
      }
    }

    let cor = '#64748B';
    if (raw.cor !== undefined && raw.cor !== null) {
      if (typeof raw.cor !== 'string') {
        erros.push(`${prefixo}: cor inválido`);
        ok = false;
      } else if (raw.cor.trim().length > 0) {
        cor = raw.cor;
      }
    }

    if (ok) {
      categoriasNormalizadas.push({
        id: raw.id as number,
        nome: (raw.nome as string).trim(),
        tipo: raw.tipo as BackupCategoriaV3['tipo'],
        icone,
        cor,
      });
    }
  });

  // 3. Transações
  obj.dados.transacoes.forEach((raw, idx) => {
    const prefixo = `transacoes[${idx}]`;
    if (!ehObjeto(raw)) {
      erros.push(`${prefixo}: registro inválido`);
      return;
    }

    let ok = true;

    if (!ehInteiroPositivo(raw.id) || idsTransacoes.has(raw.id)) {
      erros.push(`${prefixo}: id inválido`);
      ok = false;
    } else {
      idsTransacoes.add(raw.id);
    }

    if (!ehTextoNaoVazio(raw.descricao)) {
      erros.push(`${prefixo}: descricao inválido`);
      ok = false;
    }

    let valorCentavos = 0;
    if (versao === 1) {
      if (typeof raw.valor !== 'number' || !Number.isFinite(raw.valor)) {
        erros.push(`${prefixo}: valor inválido`);
        ok = false;
      } else {
        valorCentavos = Math.round(raw.valor * 100);
        if (!ehInteiroPositivo(valorCentavos)) {
          erros.push(`${prefixo}: valor inválido`);
          ok = false;
        }
      }
    } else {
      if (!ehInteiroPositivo(raw.valor_centavos)) {
        erros.push(`${prefixo}: valor_centavos inválido`);
        ok = false;
      } else {
        valorCentavos = raw.valor_centavos;
      }
    }

    if (typeof raw.data_compra !== 'string' || !REGEX_DATA_ISO.test(raw.data_compra)) {
      erros.push(`${prefixo}: data_compra inválido`);
      ok = false;
    }

    if (typeof raw.mes_referencia !== 'string' || !REGEX_MES_ISO.test(raw.mes_referencia)) {
      erros.push(`${prefixo}: mes_referencia inválido`);
      ok = false;
    }

    if (typeof raw.tipo !== 'string' || !TIPOS_TRANSACAO.has(raw.tipo)) {
      erros.push(`${prefixo}: tipo inválido`);
      ok = false;
    }

    if (raw.status_pago !== 0 && raw.status_pago !== 1) {
      erros.push(`${prefixo}: status_pago inválido`);
      ok = false;
    }

    if (raw.fixa !== 0 && raw.fixa !== 1) {
      erros.push(`${prefixo}: fixa inválido`);
      ok = false;
    }

    if (!ehInteiroPositivo(raw.id_conta_cartao) || !idsContas.has(raw.id_conta_cartao)) {
      erros.push(`${prefixo}: id_conta_cartao inválido`);
      ok = false;
    }

    let idCategoria: number | null = null;
    if (raw.id_categoria !== null && raw.id_categoria !== undefined) {
      if (!ehInteiroPositivo(raw.id_categoria) || !idsCategorias.has(raw.id_categoria)) {
        erros.push(`${prefixo}: id_categoria inválido`);
        ok = false;
      } else {
        idCategoria = raw.id_categoria;
      }
    }

    const parcelaAtualValida = ehInteiroPositivo(raw.parcela_atual);
    const totalParcelasValido = ehInteiroPositivo(raw.total_parcelas);
    if (!parcelaAtualValida) {
      erros.push(`${prefixo}: parcela_atual inválido`);
      ok = false;
    }
    if (!totalParcelasValido) {
      erros.push(`${prefixo}: total_parcelas inválido`);
      ok = false;
    }
    if (
      parcelaAtualValida &&
      totalParcelasValido &&
      (raw.parcela_atual as number) > (raw.total_parcelas as number)
    ) {
      erros.push(`${prefixo}: parcela_atual inválido`);
      ok = false;
    }

    let idGrupo: string | null = null;
    if (raw.id_grupo_parcela !== null && raw.id_grupo_parcela !== undefined) {
      if (typeof raw.id_grupo_parcela !== 'string') {
        erros.push(`${prefixo}: id_grupo_parcela inválido`);
        ok = false;
      } else {
        idGrupo = raw.id_grupo_parcela;
      }
    }

    let idRecorrencia: string | null = null;
    if (raw.id_recorrencia !== null && raw.id_recorrencia !== undefined) {
      if (typeof raw.id_recorrencia !== 'string' || raw.id_recorrencia.trim().length === 0) {
        erros.push(`${prefixo}: id_recorrencia inválido`);
        ok = false;
      } else {
        idRecorrencia = raw.id_recorrencia.trim();
      }
    }

    if (ok) {
      transacoesNormalizadas.push({
        id: raw.id as number,
        descricao: (raw.descricao as string).trim(),
        valor_centavos: valorCentavos,
        data_compra: raw.data_compra as string,
        mes_referencia: raw.mes_referencia as string,
        tipo: raw.tipo as BackupTransacaoV3['tipo'],
        status_pago: raw.status_pago as 0 | 1,
        fixa: raw.fixa as 0 | 1,
        id_conta_cartao: raw.id_conta_cartao as number,
        id_categoria: idCategoria,
        parcela_atual: raw.parcela_atual as number,
        total_parcelas: raw.total_parcelas as number,
        id_grupo_parcela: idGrupo,
        id_recorrencia: idRecorrencia,
      });
    }
  });

  // Backfill id_recorrencia para backups v1/v2 em transações fixas sem id_recorrencia
  const mapaMinIdFixa = new Map<string, number>();
  for (const t of transacoesNormalizadas) {
    if (t.fixa === 1 && !t.id_recorrencia) {
      const chave = `${t.descricao}|${t.tipo}|${t.id_conta_cartao}`;
      const atualMin = mapaMinIdFixa.get(chave);
      if (atualMin === undefined || t.id < atualMin) {
        mapaMinIdFixa.set(chave, t.id);
      }
    }
  }
  for (const t of transacoesNormalizadas) {
    if (t.fixa === 1 && !t.id_recorrencia) {
      const chave = `${t.descricao}|${t.tipo}|${t.id_conta_cartao}`;
      t.id_recorrencia = `rec-${mapaMinIdFixa.get(chave)}`;
    }
  }

  // 4. Recorrências ignoradas (v3+)
  const chavesIgnoradas = new Set<string>();
  const listaIgnoradas = (obj.dados.recorrencias_ignoradas as unknown[] | undefined) ?? [];
  listaIgnoradas.forEach((raw, idx) => {
    const prefixo = `recorrencias_ignoradas[${idx}]`;
    if (!ehObjeto(raw)) {
      erros.push(`${prefixo}: registro inválido`);
      return;
    }

    let ok = true;
    if (!ehTextoNaoVazio(raw.id_recorrencia)) {
      erros.push(`${prefixo}: id_recorrencia inválido`);
      ok = false;
    }
    if (typeof raw.mes_referencia !== 'string' || !REGEX_MES_ISO.test(raw.mes_referencia)) {
      erros.push(`${prefixo}: mes_referencia inválido`);
      ok = false;
    }
    if (raw.encerrar_futuros !== 0 && raw.encerrar_futuros !== 1) {
      erros.push(`${prefixo}: encerrar_futuros inválido`);
      ok = false;
    }

    if (ok) {
      const idRec = (raw.id_recorrencia as string).trim();
      const mesRef = raw.mes_referencia as string;
      const chave = `${idRec}|${mesRef}`;
      if (chavesIgnoradas.has(chave)) {
        erros.push(`${prefixo}: id_recorrencia inválido`);
        return;
      }
      chavesIgnoradas.add(chave);
      ignoradasNormalizadas.push({
        id_recorrencia: idRec,
        mes_referencia: mesRef,
        encerrar_futuros: raw.encerrar_futuros as 0 | 1,
      });
    }
  });

  if (erros.length > 0) {
    return { ok: false, erros };
  }

  return {
    ok: true,
    versaoOriginal: versao,
    backup: {
      app: APP_ID_BACKUP,
      versao_schema: VERSAO_SCHEMA_BACKUP,
      data_exportacao:
        typeof obj.data_exportacao === 'string' && obj.data_exportacao.trim().length > 0
          ? obj.data_exportacao
          : new Date().toISOString(),
      dados: {
        contas_cartoes: contasNormalizadas,
        categorias: categoriasNormalizadas,
        transacoes: transacoesNormalizadas,
        recorrencias_ignoradas: ignoradasNormalizadas,
      },
    },
  };
}
