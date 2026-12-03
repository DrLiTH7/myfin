export const SQL_SCHEMA_V1 = `
  CREATE TABLE IF NOT EXISTS contas_cartoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('CORRENTE', 'CARTEIRA', 'CARTAO')),
    limite REAL DEFAULT 0,
    dia_fechamento INTEGER,
    dia_vencimento INTEGER,
    cor TEXT DEFAULT '#2563EB'
  );

  CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('RECEITA', 'DESPESA')),
    icone TEXT DEFAULT 'pricetag-outline',
    cor TEXT DEFAULT '#64748B'
  );

  CREATE TABLE IF NOT EXISTS transacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descricao TEXT NOT NULL,
    valor REAL NOT NULL,
    data_compra TEXT NOT NULL,
    mes_referencia TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('RECEITA_FIXA', 'RENDA_EXTRA', 'DESPESA')),
    status_pago INTEGER DEFAULT 0,
    fixa INTEGER DEFAULT 0,
    id_conta_cartao INTEGER NOT NULL,
    id_categoria INTEGER,
    parcela_atual INTEGER DEFAULT 1,
    total_parcelas INTEGER DEFAULT 1,
    id_grupo_parcela TEXT,
    FOREIGN KEY (id_conta_cartao) REFERENCES contas_cartoes(id) ON DELETE CASCADE,
    FOREIGN KEY (id_categoria) REFERENCES categorias(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_transacoes_mes ON transacoes(mes_referencia);
  CREATE INDEX IF NOT EXISTS idx_transacoes_grupo ON transacoes(id_grupo_parcela);
`;

export const SQL_MIGRACAO_V2 = `
  CREATE TABLE contas_cartoes_v2 (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('CORRENTE', 'CARTEIRA', 'CARTAO')),
    limite_centavos INTEGER NOT NULL DEFAULT 0,
    dia_fechamento INTEGER,
    dia_vencimento INTEGER,
    cor TEXT DEFAULT '#2563EB'
  );

  INSERT INTO contas_cartoes_v2 (id, nome, tipo, limite_centavos, dia_fechamento, dia_vencimento, cor)
  SELECT
    id,
    nome,
    tipo,
    CAST(ROUND(COALESCE(limite, 0) * 100) AS INTEGER),
    dia_fechamento,
    dia_vencimento,
    cor
  FROM contas_cartoes;

  CREATE TABLE transacoes_v2 (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descricao TEXT NOT NULL,
    valor_centavos INTEGER NOT NULL,
    data_compra TEXT NOT NULL,
    mes_referencia TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('RECEITA_FIXA', 'RENDA_EXTRA', 'DESPESA')),
    status_pago INTEGER DEFAULT 0,
    fixa INTEGER DEFAULT 0,
    id_conta_cartao INTEGER NOT NULL,
    id_categoria INTEGER,
    parcela_atual INTEGER DEFAULT 1,
    total_parcelas INTEGER DEFAULT 1,
    id_grupo_parcela TEXT,
    FOREIGN KEY (id_conta_cartao) REFERENCES contas_cartoes(id) ON DELETE CASCADE,
    FOREIGN KEY (id_categoria) REFERENCES categorias(id) ON DELETE SET NULL
  );

  INSERT INTO transacoes_v2 (
    id, descricao, valor_centavos, data_compra, mes_referencia, tipo,
    status_pago, fixa, id_conta_cartao, id_categoria,
    parcela_atual, total_parcelas, id_grupo_parcela
  )
  SELECT
    id,
    descricao,
    CAST(ROUND(valor * 100) AS INTEGER),
    data_compra,
    mes_referencia,
    tipo,
    status_pago,
    fixa,
    id_conta_cartao,
    id_categoria,
    parcela_atual,
    total_parcelas,
    id_grupo_parcela
  FROM transacoes;

  DROP TABLE transacoes;
  DROP TABLE contas_cartoes;

  ALTER TABLE contas_cartoes_v2 RENAME TO contas_cartoes;
  ALTER TABLE transacoes_v2 RENAME TO transacoes;

  CREATE INDEX IF NOT EXISTS idx_transacoes_mes ON transacoes(mes_referencia);
  CREATE INDEX IF NOT EXISTS idx_transacoes_grupo ON transacoes(id_grupo_parcela);
`;

export const SQL_MIGRACAO_V3 = `
  ALTER TABLE transacoes ADD COLUMN id_recorrencia TEXT;

  CREATE INDEX IF NOT EXISTS idx_transacoes_recorrencia ON transacoes(id_recorrencia);

  CREATE TABLE IF NOT EXISTS recorrencias_ignoradas (
    id_recorrencia TEXT NOT NULL,
    mes_referencia TEXT NOT NULL,
    encerrar_futuros INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (id_recorrencia, mes_referencia)
  );

  UPDATE transacoes
  SET id_recorrencia = 'rec-' || (
    SELECT MIN(t2.id)
    FROM transacoes t2
    WHERE t2.fixa = 1
      AND t2.descricao = transacoes.descricao
      AND t2.tipo = transacoes.tipo
      AND t2.id_conta_cartao = transacoes.id_conta_cartao
  )
  WHERE fixa = 1 AND id_recorrencia IS NULL;
`;
