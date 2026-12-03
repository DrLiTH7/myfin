/**
 * Utilitários de manipulação de datas locais e cálculo de fechamento de fatura.
 */

export function hojeISO(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function mesAtual(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  return `${ano}-${mes}`;
}

export function mesDeData(dataISO: string): string {
  return dataISO.slice(0, 7);
}

export function diasNoMes(ano: number, mes: number): number {
  return new Date(ano, mes, 0).getDate();
}

export function addMeses(mesYYYYMM: string, delta: number): string {
  const [anoStr, mesStr] = mesYYYYMM.split('-');
  const ano = Number(anoStr);
  const mes = Number(mesStr);

  const totalMeses = ano * 12 + (mes - 1) + delta;
  const novoAno = Math.floor(totalMeses / 12);
  const novoMes = ((totalMeses % 12) + 12) % 12 + 1;

  return `${novoAno}-${String(novoMes).padStart(2, '0')}`;
}

export function ajustarDataParaMes(dataISO: string, mesAlvo: string): string {
  const [, , diaStr] = dataISO.split('-');
  const [anoAlvoStr, mesAlvoStr] = mesAlvo.split('-');
  const anoAlvo = Number(anoAlvoStr);
  const mesNum = Number(mesAlvoStr);
  const diaOriginal = Number(diaStr);

  const limiteDias = diasNoMes(anoAlvo, mesNum);
  const diaFinal = Math.min(Math.max(1, diaOriginal), limiteDias);

  return `${anoAlvoStr}-${mesAlvoStr}-${String(diaFinal).padStart(2, '0')}`;
}

/**
 * Calcula o mês de referência da 1ª parcela de uma compra no cartão.
 * Se dia >= dia_fechamento efetivo do mês, entra no mês seguinte.
 */
export function calcularMesPrimeiraParcela(dataISO: string, diaFechamento: number): string {
  const [anoStr, mesStr, diaStr] = dataISO.split('-');
  const ano = Number(anoStr);
  const mes = Number(mesStr);
  const dia = Number(diaStr);

  const fechamentoEfetivo = Math.min(diaFechamento, diasNoMes(ano, mes));
  const mesCompra = `${anoStr}-${mesStr}`;

  if (dia >= fechamentoEfetivo) {
    return addMeses(mesCompra, 1);
  }
  return mesCompra;
}

export function gerarIdGrupo(): string {
  return Date.now().toString() + '-' + Math.random().toString(36).slice(2);
}

export function gerarIdRecorrencia(): string {
  return 'rec-' + Date.now().toString() + '-' + Math.random().toString(36).slice(2);
}

/**
 * Determina o dia preferencial de uma recorrência evitando perda de dia em meses curtos
 * (ex: dia 30 -> fev/28 -> volta para 30 em março).
 */
export function calcularDiaRecorrencia(dataOrigem: string, datasSerie: string[]): number {
  const [anoStr, mesStr, diaStr] = dataOrigem.split('-');
  const ano = Number(anoStr);
  const mes = Number(mesStr);
  const diaOrigem = Number(diaStr);

  const ultimoDiaOrigem = diasNoMes(ano, mes);
  if (diaOrigem < ultimoDiaOrigem) {
    return diaOrigem;
  }

  let maiorDia = diaOrigem;
  for (const data of datasSerie) {
    const d = Number(data.split('-')[2]);
    if (Number.isInteger(d) && d > maiorDia) {
      maiorDia = d;
    }
  }
  return maiorDia;
}

export function montarDataRecorrencia(diaPreferencial: number, mesAlvo: string): string {
  const [anoAlvoStr, mesAlvoStr] = mesAlvo.split('-');
  const limiteDias = diasNoMes(Number(anoAlvoStr), Number(mesAlvoStr));
  const diaFinal = Math.min(Math.max(1, diaPreferencial), limiteDias);
  return `${anoAlvoStr}-${mesAlvoStr}-${String(diaFinal).padStart(2, '0')}`;
}

export function carimboDataHoraLocal(d: Date = new Date()): string {
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  const hora = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const seg = String(d.getSeconds()).padStart(2, '0');
  return `${ano}-${mes}-${dia}_${hora}${min}${seg}`;
}
