import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

import { SQL_MIGRACAO_V2, SQL_MIGRACAO_V3, SQL_SCHEMA_V1 } from '../src/database/schemaSql.ts';
import { calcularDiaRecorrencia, montarDataRecorrencia } from '../src/utils/dateLogic.ts';

describe('Migração SQLite v1 -> v2 (centavos INTEGER)', () => {
  it('converte colunas, preserva IDs, recria índices e mantém integridade referencial', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec(SQL_SCHEMA_V1);

    db.prepare(
      "INSERT INTO categorias (id, nome, tipo, icone, cor) VALUES (10, 'Mercado', 'DESPESA', 'cart-outline', '#2563EB');"
    ).run();

    db.prepare(
      "INSERT INTO contas_cartoes (id, nome, tipo, limite, dia_fechamento, dia_vencimento, cor) VALUES (1, 'Nubank', 'CARTAO', 1500.5, 25, 5, '#7C3AED');"
    ).run();
    db.prepare(
      "INSERT INTO contas_cartoes (id, nome, tipo, limite, dia_fechamento, dia_vencimento, cor) VALUES (2, 'Conta', 'CORRENTE', 0, NULL, NULL, '#2563EB');"
    ).run();

    const insertTx = db.prepare(
      `INSERT INTO transacoes (
         id, descricao, valor, data_compra, mes_referencia, tipo,
         status_pago, fixa, id_conta_cartao, id_categoria,
         parcela_atual, total_parcelas, id_grupo_parcela
       ) VALUES (?, ?, ?, '2026-11-10', '2026-11', 'DESPESA', 0, 0, ?, 10, 1, 1, NULL);`
    );
    insertTx.run(101, 'Compra A', 33.33, 1);
    insertTx.run(102, 'Compra B', 0.1 + 0.2, 1);
    insertTx.run(103, 'Compra C', 100, 2);

    // Executa migração exatamente como o db.ts
    db.exec('PRAGMA foreign_keys = OFF;');
    db.exec('BEGIN;');
    db.exec(SQL_MIGRACAO_V2);
    const fkViolations = db.prepare('PRAGMA foreign_key_check;').all();
    assert.equal(fkViolations.length, 0);
    db.exec('COMMIT;');
    db.exec('PRAGMA foreign_keys = ON;');

    // 1. Verifica colunas novas e remoção das antigas
    const colsContas = db.prepare('PRAGMA table_info(contas_cartoes);').all() as { name: string }[];
    const nomesColsContas = colsContas.map((c) => c.name);
    assert.ok(nomesColsContas.includes('limite_centavos'));
    assert.ok(!nomesColsContas.includes('limite'));

    const colsTx = db.prepare('PRAGMA table_info(transacoes);').all() as { name: string }[];
    const nomesColsTx = colsTx.map((c) => c.name);
    assert.ok(nomesColsTx.includes('valor_centavos'));
    assert.ok(!nomesColsTx.includes('valor'));

    // 2. Verifica conversão exata e preservação de IDs
    const cartao = db
      .prepare('SELECT id, limite_centavos FROM contas_cartoes WHERE id = 1;')
      .get() as { id: number; limite_centavos: number };
    assert.equal(cartao.id, 1);
    assert.equal(cartao.limite_centavos, 150050);

    const txs = db
      .prepare('SELECT id, valor_centavos FROM transacoes ORDER BY id ASC;')
      .all() as { id: number; valor_centavos: number }[];
    assert.deepEqual(
      txs.map((r) => ({ id: r.id, valor_centavos: r.valor_centavos })),
      [
        { id: 101, valor_centavos: 3333 },
        { id: 102, valor_centavos: 30 },
        { id: 103, valor_centavos: 10000 },
      ]
    );

    // 3. Verifica recriação dos índices
    const indices = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'transacoes';")
      .all() as { name: string }[];
    const nomesIndices = indices.map((i) => i.name);
    assert.ok(nomesIndices.includes('idx_transacoes_mes'));
    assert.ok(nomesIndices.includes('idx_transacoes_grupo'));

    // 4. Verifica ON DELETE SET NULL ao excluir categoria
    db.prepare('DELETE FROM categorias WHERE id = 10;').run();
    const txSemCat = db
      .prepare('SELECT id_categoria FROM transacoes WHERE id = 101;')
      .get() as { id_categoria: number | null };
    assert.equal(txSemCat.id_categoria, null);

    // 5. Verifica ON DELETE CASCADE ao excluir conta
    db.prepare('DELETE FROM contas_cartoes WHERE id = 1;').run();
    const restantes = db
      .prepare('SELECT id FROM transacoes ORDER BY id ASC;')
      .all() as { id: number }[];
    assert.deepEqual(
      restantes.map((r) => ({ id: r.id })),
      [{ id: 103 }]
    );
  });

  it('migra v2 -> v3 preenchendo id_recorrencia e replica receitas fixas para meses seguintes', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec(SQL_SCHEMA_V1);

    db.prepare(
      "INSERT INTO contas_cartoes (id, nome, tipo, limite, dia_fechamento, dia_vencimento, cor) VALUES (1, 'Conta Principal', 'CORRENTE', 0, NULL, NULL, '#2563EB');"
    ).run();

    // Salário fixo em nov/2026 no dia 30 + Aluguel fixo já presente em nov e dez/2026
    db.prepare(
      `INSERT INTO transacoes (
         id, descricao, valor, data_compra, mes_referencia, tipo,
         status_pago, fixa, id_conta_cartao, id_categoria, parcela_atual, total_parcelas, id_grupo_parcela
       ) VALUES (10, 'Salário', 5000, '2026-11-30', '2026-11', 'RECEITA_FIXA', 1, 1, 1, NULL, 1, 1, NULL);`
    ).run();
    db.prepare(
      `INSERT INTO transacoes (
         id, descricao, valor, data_compra, mes_referencia, tipo,
         status_pago, fixa, id_conta_cartao, id_categoria, parcela_atual, total_parcelas, id_grupo_parcela
       ) VALUES (20, 'Aluguel', 1500, '2026-11-05', '2026-11', 'DESPESA', 1, 1, 1, NULL, 1, 1, NULL);`
    ).run();
    db.prepare(
      `INSERT INTO transacoes (
         id, descricao, valor, data_compra, mes_referencia, tipo,
         status_pago, fixa, id_conta_cartao, id_categoria, parcela_atual, total_parcelas, id_grupo_parcela
       ) VALUES (21, 'Aluguel', 1500, '2026-12-05', '2026-12', 'DESPESA', 0, 1, 1, NULL, 1, 1, NULL);`
    ).run();

    // Aplica v2 e v3
    db.exec('PRAGMA foreign_keys = OFF;');
    db.exec('BEGIN;');
    db.exec(SQL_MIGRACAO_V2);
    db.exec('COMMIT;');
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec(SQL_MIGRACAO_V3);

    // Backfill agrupa Aluguel de nov e dez no mesmo id_recorrencia
    const recs = db
      .prepare('SELECT id, id_recorrencia FROM transacoes ORDER BY id ASC;')
      .all() as { id: number; id_recorrencia: string | null }[];
    assert.deepEqual(
      recs.map((r) => ({ id: r.id, id_recorrencia: r.id_recorrencia })),
      [
        { id: 10, id_recorrencia: 'rec-10' },
        { id: 20, id_recorrencia: 'rec-20' },
        { id: 21, id_recorrencia: 'rec-20' },
      ]
    );

    // Helper que espelha executarGarantirFixasNoMes
    const garantirMes = (mesAlvo: string): number => {
      const series = db
        .prepare(
          'SELECT DISTINCT id_recorrencia FROM transacoes WHERE id_recorrencia IS NOT NULL AND mes_referencia < ?;'
        )
        .all(mesAlvo) as { id_recorrencia: string }[];
      const existentes = new Set(
        (
          db
            .prepare(
              'SELECT DISTINCT id_recorrencia FROM transacoes WHERE mes_referencia = ? AND id_recorrencia IS NOT NULL;'
            )
            .all(mesAlvo) as { id_recorrencia: string }[]
        ).map((r) => r.id_recorrencia)
      );
      const bloqueadas = new Set(
        (
          db
            .prepare(
              'SELECT DISTINCT id_recorrencia FROM recorrencias_ignoradas WHERE mes_referencia = ? OR (encerrar_futuros = 1 AND mes_referencia <= ?);'
            )
            .all(mesAlvo, mesAlvo) as { id_recorrencia: string }[]
        ).map((r) => r.id_recorrencia)
      );

      let inseridas = 0;
      for (const { id_recorrencia: idRec } of series) {
        if (existentes.has(idRec) || bloqueadas.has(idRec)) continue;
        const origem = db
          .prepare(
            'SELECT * FROM transacoes WHERE id_recorrencia = ? AND mes_referencia < ? ORDER BY mes_referencia DESC, id DESC LIMIT 1;'
          )
          .get(idRec, mesAlvo) as {
            descricao: string;
            valor_centavos: number;
            data_compra: string;
            tipo: string;
            fixa: number;
            id_conta_cartao: number;
            id_categoria: number | null;
          } | undefined;
        if (!origem || origem.fixa !== 1) continue;

        const datas = (
          db
            .prepare(
              'SELECT data_compra FROM transacoes WHERE id_recorrencia = ? AND mes_referencia < ?;'
            )
            .all(idRec, mesAlvo) as { data_compra: string }[]
        ).map((d) => d.data_compra);

        const dia = calcularDiaRecorrencia(origem.data_compra, datas);
        const novaData = montarDataRecorrencia(dia, mesAlvo);

        db.prepare(
          `INSERT INTO transacoes (
             descricao, valor_centavos, data_compra, mes_referencia, tipo,
             status_pago, fixa, id_conta_cartao, id_categoria,
             parcela_atual, total_parcelas, id_grupo_parcela, id_recorrencia
           ) VALUES (?, ?, ?, ?, ?, 0, 1, ?, ?, 1, 1, NULL, ?);`
        ).run(
          origem.descricao,
          origem.valor_centavos,
          novaData,
          mesAlvo,
          origem.tipo,
          origem.id_conta_cartao,
          origem.id_categoria,
          idRec
        );
        inseridas++;
      }
      return inseridas;
    };

    // Não replica para mês anterior (out/2026)
    assert.equal(garantirMes('2026-10'), 0);

    // Em dez/2026, replica apenas Salário (Aluguel já existe)
    assert.equal(garantirMes('2026-12'), 1);
    const salDez = db
      .prepare("SELECT valor_centavos, data_compra, status_pago FROM transacoes WHERE id_recorrencia = 'rec-10' AND mes_referencia = '2026-12';")
      .get() as { valor_centavos: number; data_compra: string; status_pago: number };
    assert.deepEqual(
      { ...salDez },
      { valor_centavos: 500000, data_compra: '2026-12-30', status_pago: 0 }
    );

    // Pulando jan/2027 direto para fev/2027 e depois mar/2027 (sem perda do dia 30)
    assert.equal(garantirMes('2027-02'), 2);
    assert.equal(garantirMes('2027-03'), 2);
    const salFev = db
      .prepare("SELECT data_compra FROM transacoes WHERE id_recorrencia = 'rec-10' AND mes_referencia = '2027-02';")
      .get() as { data_compra: string };
    const salMar = db
      .prepare("SELECT data_compra FROM transacoes WHERE id_recorrencia = 'rec-10' AND mes_referencia = '2027-03';")
      .get() as { data_compra: string };
    assert.equal(salFev.data_compra, '2027-02-28');
    assert.equal(salMar.data_compra, '2027-03-30');

    // Exclusão pontual em dez/2026 não recria zumbi e mantém jan/2027 ativo
    db.prepare("DELETE FROM transacoes WHERE id_recorrencia = 'rec-10' AND mes_referencia = '2026-12';").run();
    db.prepare("INSERT INTO recorrencias_ignoradas (id_recorrencia, mes_referencia, encerrar_futuros) VALUES ('rec-10', '2026-12', 0);").run();
    assert.equal(garantirMes('2026-12'), 0);
    assert.equal(garantirMes('2027-01'), 2);

    // Encerrar recorrência a partir de abr/2027 bloqueia abr e mai/2027
    db.prepare("INSERT INTO recorrencias_ignoradas (id_recorrencia, mes_referencia, encerrar_futuros) VALUES ('rec-10', '2027-04', 1);").run();
    assert.equal(garantirMes('2027-04'), 1); // apenas Aluguel
    assert.equal(garantirMes('2027-05'), 1); // apenas Aluguel
  });
});
