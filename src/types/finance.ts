export type TipoConta = 'CORRENTE' | 'CARTEIRA' | 'CARTAO';

export type TipoCategoria = 'RECEITA' | 'DESPESA';

export type TipoTransacao = 'RECEITA_FIXA' | 'RENDA_EXTRA' | 'DESPESA';

export type FiltroExtrato = 'TODOS' | 'RECEITAS' | 'DESPESAS' | 'PENDENTES';

export type StatusFatura = 'ABERTA' | 'PAGA' | 'VAZIA';

export interface ContaCartao {
  id: number;
  nome: string;
  tipo: TipoConta;
  limite: number;
  dia_fechamento: number | null;
  dia_vencimento: number | null;
  cor: string;
}

export type ContaCartaoRow = Omit<ContaCartao, 'limite'> & {
  limite_centavos: number;
};

export interface Categoria {
  id: number;
  nome: string;
  tipo: TipoCategoria;
  icone: string;
  cor: string;
}

export interface Transacao {
  id: number;
  descricao: string;
  valor: number;
  data_compra: string;
  mes_referencia: string;
  tipo: TipoTransacao;
  status_pago: 0 | 1;
  fixa: 0 | 1;
  id_conta_cartao: number;
  id_categoria: number | null;
  parcela_atual: number;
  total_parcelas: number;
  id_grupo_parcela: string | null;
  id_recorrencia: string | null;
}

export interface RecorrenciaIgnorada {
  id_recorrencia: string;
  mes_referencia: string;
  encerrar_futuros: 0 | 1;
}

export type TransacaoRow = Omit<Transacao, 'valor'> & {
  valor_centavos: number;
};

export interface TransacaoDetalhada extends Transacao {
  conta_nome: string;
  conta_tipo: TipoConta;
  conta_cor: string;
  categoria_nome: string | null;
  categoria_icone: string | null;
  categoria_cor: string | null;
}

export type TransacaoDetalhadaRow = Omit<TransacaoDetalhada, 'valor'> & {
  valor_centavos: number;
};

export interface NovaTransacaoInput {
  descricao: string;
  valorTotal: number;
  data_compra: string;
  tipo: TipoTransacao;
  id_conta_cartao: number;
  id_categoria: number | null;
  total_parcelas: number;
  status_pago: 0 | 1;
  fixa: 0 | 1;
}

export interface ResumoMes {
  receitaFixa: number;
  rendaExtra: number;
  receitaTotal: number;
  despesasDiretas: number;
  faturasCartoes: number;
  despesasTotal: number;
  saldoLivre: number;
  totalPago: number;
  totalPendente: number;
}

export interface FaturaCartao {
  cartao: ContaCartao;
  mes: string;
  total: number;
  totalPendente: number;
  qtdItens: number;
  status: StatusFatura;
  limiteUtilizado: number;
}

export interface DespesaCategoria {
  id_categoria: number | null;
  nome: string;
  cor: string;
  icone: string;
  total: number;
  percentual: number;
}

export interface ProjecaoMes {
  mes: string;
  cartoes: number;
  fixas: number;
  fixasEstimadas: boolean;
}

export type { BackupV3 as BackupFile } from '@/src/utils/backupFormat';
