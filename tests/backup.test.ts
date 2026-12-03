import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { prepararBackup } from '../src/utils/backupFormat.ts';

function criarBackupV3Valido() {
  return {
    app: 'financas-domesticas',
    versao_schema: 3,
    data_exportacao: '2026-11-28T17:00:00.000Z',
    dados: {
      contas_cartoes: [
        {
          id: 1,
          nome: 'Nubank',
          tipo: 'CARTAO',
          limite_centavos: 150050,
          dia_fechamento: 25,
          dia_vencimento: 5,
          cor: '#7C3AED',
        },
        {
          id: 2,
          nome: 'Conta Principal',
          tipo: 'CORRENTE',
          limite_centavos: 0,
          dia_fechamento: null,
          dia_vencimento: null,
          cor: '#2563EB',
        },
      ],
      categorias: [
        {
          id: 1,
          nome: 'Supermercado',
          tipo: 'DESPESA',
          icone: 'cart-outline',
          cor: '#2563EB',
        },
      ],
      transacoes: [
        {
          id: 1,
          descricao: 'Compra teste',
          valor_centavos: 3333,
          data_compra: '2026-11-10',
          mes_referencia: '2026-11',
          tipo: 'DESPESA',
          status_pago: 0,
          fixa: 0,
          id_conta_cartao: 1,
          id_categoria: 1,
          parcela_atual: 1,
          total_parcelas: 3,
          id_grupo_parcela: 'grp-1',
          id_recorrencia: null,
        },
      ],
      recorrencias_ignoradas: [
        {
          id_recorrencia: 'rec-10',
          mes_referencia: '2026-12',
          encerrar_futuros: 0,
        },
      ],
    },
  };
}

describe('Validação e migração de formato de backup', () => {
  it('converte backup v1 válido em reais para v3 e gera id_recorrencia em fixas', () => {
    const v1 = {
      app: 'financas-domesticas',
      versao_schema: 1,
      data_exportacao: '2026-11-28T17:00:00.000Z',
      dados: {
        contas_cartoes: [
          {
            id: 1,
            nome: 'Nubank',
            tipo: 'CARTAO',
            limite: 1500.5,
            dia_fechamento: 25,
            dia_vencimento: 5,
            cor: '#7C3AED',
          },
          {
            id: 2,
            nome: 'Conta Principal',
            tipo: 'CORRENTE',
            limite: 0,
            dia_fechamento: null,
            dia_vencimento: null,
            cor: '#2563EB',
          },
        ],
        categorias: [
          {
            id: 1,
            nome: 'Alimentação',
            tipo: 'DESPESA',
            icone: 'restaurant-outline',
            cor: '#EA580C',
          },
        ],
        transacoes: [
          {
            id: 10,
            descricao: 'Almoço',
            valor: 33.33,
            data_compra: '2026-11-10',
            mes_referencia: '2026-11',
            tipo: 'DESPESA',
            status_pago: 0,
            fixa: 0,
            id_conta_cartao: 1,
            id_categoria: 1,
            parcela_atual: 1,
            total_parcelas: 1,
            id_grupo_parcela: null,
          },
          {
            id: 11,
            descricao: 'Salário',
            valor: 0.1 + 0.2,
            data_compra: '2026-11-05',
            mes_referencia: '2026-11',
            tipo: 'RECEITA_FIXA',
            status_pago: 1,
            fixa: 1,
            id_conta_cartao: 2,
            id_categoria: null,
            parcela_atual: 1,
            total_parcelas: 1,
            id_grupo_parcela: null,
          },
        ],
      },
    };

    const res = prepararBackup(v1);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.versaoOriginal, 1);
      assert.equal(res.backup.versao_schema, 3);
      assert.equal(res.backup.dados.contas_cartoes[0].limite_centavos, 150050);
      assert.equal(res.backup.dados.transacoes[0].valor_centavos, 3333);
      assert.equal(res.backup.dados.transacoes[0].id_recorrencia, null);
      assert.equal(res.backup.dados.transacoes[1].valor_centavos, 30);
      assert.equal(res.backup.dados.transacoes[1].id_recorrencia, 'rec-11');
      assert.deepEqual(res.backup.dados.recorrencias_ignoradas, []);
    }
  });

  it('aceita backup v2 válido convertendo para v3 com recorrencias_ignoradas vazio', () => {
    const v3 = criarBackupV3Valido();
    const v2 = {
      ...v3,
      versao_schema: 2,
      dados: {
        contas_cartoes: v3.dados.contas_cartoes,
        categorias: v3.dados.categorias,
        transacoes: v3.dados.transacoes.map(({ id_recorrencia: _ign, ...resto }) => resto),
      },
    };
    const res = prepararBackup(v2);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.versaoOriginal, 2);
      assert.equal(res.backup.versao_schema, 3);
      assert.deepEqual(res.backup.dados.recorrencias_ignoradas, []);
    }
  });

  it('aceita backup v3 válido preservando recorrencias_ignoradas', () => {
    const res = prepararBackup(criarBackupV3Valido());
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.versaoOriginal, 3);
      assert.equal(res.backup.dados.recorrencias_ignoradas.length, 1);
    }
  });

  it('rejeita app incorreto, versão não suportada e arrays ausentes', () => {
    const appErrado = { ...criarBackupV3Valido(), app: 'outro-app' };
    assert.equal(prepararBackup(appErrado).ok, false);

    const versaoNova = { ...criarBackupV3Valido(), versao_schema: 4 };
    assert.equal(prepararBackup(versaoNova).ok, false);

    const semArrays = {
      app: 'financas-domesticas',
      versao_schema: 3,
      dados: { contas_cartoes: [] },
    };
    assert.equal(prepararBackup(semArrays).ok, false);
  });

  it('rejeita transação com conta inexistente apontando transacoes[0]', () => {
    const b = criarBackupV3Valido();
    b.dados.transacoes[0].id_conta_cartao = 999;
    const res = prepararBackup(b);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.erros.some((e) => e.includes('transacoes[0]')));
    }
  });

  it('rejeita id de conta duplicado', () => {
    const b = criarBackupV3Valido();
    b.dados.contas_cartoes[1].id = 1;
    const res = prepararBackup(b);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.erros.some((e) => e.includes('contas_cartoes[1]')));
    }
  });

  it('rejeita data_compra fora do formato ISO', () => {
    const b = criarBackupV3Valido();
    b.dados.transacoes[0].data_compra = '28/11/2026';
    const res = prepararBackup(b);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.erros.some((e) => e.includes('transacoes[0]') && e.includes('data_compra')));
    }
  });

  it('rejeita valor_centavos não inteiro em v3', () => {
    const b = criarBackupV3Valido();
    b.dados.transacoes[0].valor_centavos = 10.5;
    const res = prepararBackup(b);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.erros.some((e) => e.includes('transacoes[0]') && e.includes('valor_centavos')));
    }
  });

  it('rejeita parcela_atual maior que total_parcelas', () => {
    const b = criarBackupV3Valido();
    b.dados.transacoes[0].parcela_atual = 3;
    b.dados.transacoes[0].total_parcelas = 2;
    const res = prepararBackup(b);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.erros.some((e) => e.includes('transacoes[0]') && e.includes('parcela_atual')));
    }
  });

  it('rejeita recorrencias_ignoradas com mes_referencia inválido', () => {
    const b = criarBackupV3Valido();
    b.dados.recorrencias_ignoradas[0].mes_referencia = '12/2026';
    const res = prepararBackup(b);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.erros.some((e) => e.includes('recorrencias_ignoradas[0]')));
    }
  });
});
