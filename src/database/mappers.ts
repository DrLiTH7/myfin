import { ContaCartao, ContaCartaoRow } from '@/src/types/finance';
import { fromCents } from '@/src/utils/money';

export function mapConta(row: ContaCartaoRow): ContaCartao {
  const { limite_centavos, ...resto } = row;
  return {
    ...resto,
    limite: fromCents(limite_centavos),
  };
}

export function mapValor<T extends { valor_centavos: number }>(
  row: T
): Omit<T, 'valor_centavos'> & { valor: number } {
  const { valor_centavos, ...resto } = row;
  return {
    ...resto,
    valor: fromCents(valor_centavos),
  };
}
