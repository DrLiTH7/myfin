/**
 * Utilitários para cálculos monetários exatos em centavos inteiros.
 */

export function toCents(valor: number): number {
  return Math.round(valor * 100);
}

export function fromCents(centavos: number): number {
  return Math.round(centavos) / 100;
}

export function somarValores(valores: number[]): number {
  let somaCentavos = 0;
  for (const valor of valores) {
    somaCentavos += toCents(valor);
  }
  return fromCents(somaCentavos);
}

/**
 * Divide um total em centavos inteiros em N parcelas inteiras em centavos.
 * Qualquer diferença de centavos em dízimas é somada na 1ª parcela.
 */
export function dividirEmParcelasCentavos(totalCentavos: number, totalParcelas: number): number[] {
  if (!Number.isInteger(totalCentavos) || totalCentavos <= 0) {
    throw new Error('O valor total em centavos deve ser um inteiro positivo.');
  }
  if (!Number.isInteger(totalParcelas) || totalParcelas < 1) {
    throw new Error('Quantidade de parcelas inválida.');
  }

  const baseCentavos = Math.floor(totalCentavos / totalParcelas);
  const primeiraCentavos = totalCentavos - baseCentavos * (totalParcelas - 1);

  const parcelas: number[] = [primeiraCentavos];
  for (let i = 1; i < totalParcelas; i++) {
    parcelas.push(baseCentavos);
  }

  return parcelas;
}

/**
 * Divide um valor total em N parcelas com arredondamento em centavos.
 * Qualquer diferença de centavos em dízimas é somada na 1ª parcela.
 */
export function dividirEmParcelas(valorTotal: number, totalParcelas: number): number[] {
  const totalCentavos = toCents(valorTotal);
  return dividirEmParcelasCentavos(totalCentavos, totalParcelas).map(fromCents);
}
