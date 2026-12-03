import * as SQLite from 'expo-sqlite';

import { SQL_MIGRACAO_V2, SQL_MIGRACAO_V3, SQL_SCHEMA_V1 } from '@/src/database/schemaSql';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initPromise: Promise<void> | null = null;

/**
 * Retorna a instância singleton do banco SQLite.
 */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('financas.db');
  }
  return dbPromise;
}

const VERSAO_ATUAL_SCHEMA = 3;

async function aplicarMigracaoV1(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(SQL_SCHEMA_V1);
  await db.execAsync('PRAGMA user_version = 1;');
}

async function aplicarMigracaoV2(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = OFF;');
  try {
    await db.withTransactionAsync(async () => {
      await db.execAsync(SQL_MIGRACAO_V2);
      const violacoes = await db.getAllAsync('PRAGMA foreign_key_check;');
      if (violacoes.length > 0) {
        throw new Error('Migração v2: violação de chave estrangeira.');
      }
      await db.execAsync('PRAGMA user_version = 2;');
    });
  } finally {
    await db.execAsync('PRAGMA foreign_keys = ON;');
  }
}

async function aplicarMigracaoV3(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(SQL_MIGRACAO_V3);
    await db.execAsync('PRAGMA user_version = 3;');
  });
}

async function executarMigracoes(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
  let versaoAtual = row?.user_version ?? 0;

  while (versaoAtual < VERSAO_ATUAL_SCHEMA) {
    const proximaVersao = versaoAtual + 1;
    switch (proximaVersao) {
      case 1:
        await aplicarMigracaoV1(db);
        break;
      case 2:
        await aplicarMigracaoV2(db);
        break;
      case 3:
        await aplicarMigracaoV3(db);
        break;
      default:
        throw new Error(`Migração desconhecida para versão ${proximaVersao}`);
    }
    versaoAtual = proximaVersao;
  }
}

async function seedInicial(db: SQLite.SQLiteDatabase): Promise<void> {
  const contasCount = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) as total FROM contas_cartoes;'
  );

  if ((contasCount?.total ?? 0) === 0) {
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO contas_cartoes (nome, tipo, limite_centavos, dia_fechamento, dia_vencimento, cor)
         VALUES (?, ?, 0, NULL, NULL, ?);`,
        ['Carteira', 'CARTEIRA', '#16A34A']
      );
      await db.runAsync(
        `INSERT INTO contas_cartoes (nome, tipo, limite_centavos, dia_fechamento, dia_vencimento, cor)
         VALUES (?, ?, 0, NULL, NULL, ?);`,
        ['Conta Principal', 'CORRENTE', '#2563EB']
      );
    });
  }

  const categoriasCount = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) as total FROM categorias;'
  );

  if ((categoriasCount?.total ?? 0) === 0) {
    const categoriasPadrao: [string, 'RECEITA' | 'DESPESA', string, string][] = [
      ['Salário', 'RECEITA', 'cash-outline', '#16A34A'],
      ['Renda Extra / Freela', 'RECEITA', 'briefcase-outline', '#0D9488'],
      ['Outros Ganhos', 'RECEITA', 'add-circle-outline', '#2563EB'],
      ['Moradia / Contas', 'DESPESA', 'home-outline', '#7C3AED'],
      ['Supermercado', 'DESPESA', 'cart-outline', '#2563EB'],
      ['Alimentação', 'DESPESA', 'restaurant-outline', '#EA580C'],
      ['Transporte', 'DESPESA', 'car-outline', '#0D9488'],
      ['Saúde', 'DESPESA', 'medkit-outline', '#DC2626'],
      ['Lazer', 'DESPESA', 'game-controller-outline', '#DB2777'],
      ['Educação', 'DESPESA', 'school-outline', '#4F46E5'],
      ['Compras', 'DESPESA', 'bag-handle-outline', '#D97706'],
      ['Outros', 'DESPESA', 'pricetag-outline', '#64748B'],
    ];

    await db.withTransactionAsync(async () => {
      for (const [nome, tipo, icone, cor] of categoriasPadrao) {
        await db.runAsync(
          'INSERT INTO categorias (nome, tipo, icone, cor) VALUES (?, ?, ?, ?);',
          [nome, tipo, icone, cor]
        );
      }
    });
  }
}

/**
 * Inicializa o banco de dados local: configura PRAGMAs, aplica migrações e popula dados iniciais.
 */
export function initDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      const db = await getDb();
      await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
      await executarMigracoes(db);
      await seedInicial(db);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
