import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  addMeses,
  ajustarDataParaMes,
  calcularDiaRecorrencia,
  calcularMesPrimeiraParcela,
  montarDataRecorrencia,
} from '../src/utils/dateLogic.ts';
import { dividirEmParcelas, dividirEmParcelasCentavos, somarValores } from '../src/utils/money.ts';
import { formatBRL } from '../src/utils/formatters.ts';

describe('Regras de fechamento de fatura e datas', () => {
  it('calcula o mês da 1ª parcela considerando dia de fechamento e dias do mês', () => {
    assert.equal(calcularMesPrimeiraParcela('2026-11-10', 25), '2026-11');
    assert.equal(calcularMesPrimeiraParcela('2026-11-25', 25), '2026-12');
    assert.equal(calcularMesPrimeiraParcela('2026-12-28', 25), '2027-01');
    assert.equal(calcularMesPrimeiraParcela('2026-02-28', 31), '2026-03');
    assert.equal(calcularMesPrimeiraParcela('2026-02-27', 31), '2026-02');
  });

  it('avança e retrocede meses com virada de ano', () => {
    assert.equal(addMeses('2026-12', 1), '2027-01');
    assert.equal(addMeses('2026-01', -1), '2025-12');
    assert.equal(addMeses('2026-11', 13), '2027-12');
  });

  it('ajusta data de compra clonada respeitando último dia do mês e ano bissexto', () => {
    assert.equal(ajustarDataParaMes('2026-01-31', '2026-02'), '2026-02-28');
    assert.equal(ajustarDataParaMes('2028-01-31', '2028-02'), '2028-02-29');
  });

  it('preserva o dia original da recorrência após meses curtos sem perder edição explícita', () => {
    const diaAposFev = calcularDiaRecorrencia('2027-02-28', ['2026-11-30', '2027-02-28']);
    assert.equal(diaAposFev, 30);
    assert.equal(montarDataRecorrencia(diaAposFev, '2027-03'), '2027-03-30');

    const diaEditado = calcularDiaRecorrencia('2027-02-15', ['2026-11-30', '2027-02-15']);
    assert.equal(diaEditado, 15);
    assert.equal(montarDataRecorrencia(diaEditado, '2027-03'), '2027-03-15');
  });
});

describe('Regras monetárias e parcelamento', () => {
  it('divide valores em parcelas ajustando centavos na 1ª parcela', () => {
    const p1 = dividirEmParcelas(100, 3);
    assert.deepEqual(p1, [33.34, 33.33, 33.33]);
    assert.equal(somarValores(p1), 100);

    const p2 = dividirEmParcelas(10, 1);
    assert.deepEqual(p2, [10]);
    assert.equal(somarValores(p2), 10);

    const p3 = dividirEmParcelas(0.05, 3);
    assert.deepEqual(p3, [0.03, 0.01, 0.01]);
    assert.equal(somarValores(p3), 0.05);
  });

  it('divide valores diretamente em centavos inteiros e valida entradas inválidas', () => {
    assert.deepEqual(dividirEmParcelasCentavos(10000, 3), [3334, 3333, 3333]);
    assert.deepEqual(dividirEmParcelasCentavos(5, 3), [3, 1, 1]);
    assert.throws(() => dividirEmParcelasCentavos(0, 1));
    assert.throws(() => dividirEmParcelasCentavos(100, 0));
  });

  it('formata valores em Real Brasileiro (BRL) deterministicamente', () => {
    assert.equal(formatBRL(1250), 'R$ 1.250,00');
    assert.equal(formatBRL(-1250.5), '-R$ 1.250,50');
    assert.equal(formatBRL(0.1 + 0.2), 'R$ 0,30');
    assert.equal(formatBRL(1234567.891), 'R$ 1.234.567,89');
  });
});
