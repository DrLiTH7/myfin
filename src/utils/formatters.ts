/**
 * Utilitários de formatação pt-BR (moeda, datas, meses e máscara de entrada).
 */

export const NOMES_MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

const NOMES_MESES_CURTOS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
] as const;

export function formatBRL(valor: number): string {
  const centavosTotais = Math.round(valor * 100);
  const negativo = centavosTotais < 0;
  const absCentavos = Math.abs(centavosTotais);

  const inteiroStr = Math.floor(absCentavos / 100).toString();
  const decimaisStr = (absCentavos % 100).toString().padStart(2, '0');

  let inteiroFormatado = '';
  for (let i = 0; i < inteiroStr.length; i++) {
    const posReversa = inteiroStr.length - i;
    if (i > 0 && posReversa % 3 === 0) {
      inteiroFormatado += '.';
    }
    inteiroFormatado += inteiroStr[i];
  }

  const prefixo = negativo ? '-R$ ' : 'R$ ';
  return `${prefixo}${inteiroFormatado},${decimaisStr}`;
}

export function formatarDataBR(dataISO: string): string {
  const partes = dataISO.split('-');
  if (partes.length !== 3) return dataISO;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function formatarMesExtenso(mesYYYYMM: string): string {
  const [anoStr, mesStr] = mesYYYYMM.split('-');
  const mesIdx = Number(mesStr) - 1;
  const nomeMes = NOMES_MESES[mesIdx] ?? mesStr;
  return `${nomeMes} ${anoStr}`;
}

export function formatarMesCurto(mesYYYYMM: string): string {
  const [anoStr, mesStr] = mesYYYYMM.split('-');
  const mesIdx = Number(mesStr) - 1;
  const nomeCurto = NOMES_MESES_CURTOS[mesIdx] ?? mesStr;
  return `${nomeCurto}/${anoStr.slice(-2)}`;
}

/**
 * Converte uma string de dígitos (ex: '12345') para valor em reais (123.45).
 */
export function centavosDigitadosParaValor(digitos: string): number {
  const limpo = digitos.replace(/\D/g, '');
  if (!limpo) return 0;
  const centavos = parseInt(limpo, 10);
  return Math.round(centavos) / 100;
}

/**
 * Converte um valor em reais (123.45) para string de dígitos de centavos ('12345').
 */
export function valorParaCentavosDigitados(valor: number): string {
  const centavos = Math.round(Math.max(0, valor) * 100);
  if (centavos === 0) return '';
  return String(centavos);
}
