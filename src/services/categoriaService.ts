import { getDb } from '@/src/database/db';
import { Categoria, TipoCategoria } from '@/src/types/finance';

export async function listarCategorias(tipo?: TipoCategoria): Promise<Categoria[]> {
  const db = await getDb();
  if (tipo) {
    return db.getAllAsync<Categoria>(
      'SELECT * FROM categorias WHERE tipo = ? ORDER BY nome ASC;',
      [tipo]
    );
  }
  return db.getAllAsync<Categoria>('SELECT * FROM categorias ORDER BY tipo ASC, nome ASC;');
}

export async function criarCategoria(input: {
  nome: string;
  tipo: TipoCategoria;
  icone?: string;
  cor?: string;
}): Promise<number> {
  const nome = input.nome.trim();
  if (!nome) {
    throw new Error('Informe o nome da categoria.');
  }

  const db = await getDb();
  const res = await db.runAsync(
    'INSERT INTO categorias (nome, tipo, icone, cor) VALUES (?, ?, ?, ?);',
    [nome, input.tipo, input.icone ?? 'pricetag-outline', input.cor ?? '#64748B']
  );
  return res.lastInsertRowId;
}

export async function excluirCategoria(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM categorias WHERE id = ?;', [id]);
}

export async function buscarCategoriaPorNome(nome: string): Promise<Categoria | null> {
  const db = await getDb();
  return db.getFirstAsync<Categoria>(
    'SELECT * FROM categorias WHERE LOWER(nome) = LOWER(?) LIMIT 1;',
    [nome.trim()]
  );
}
