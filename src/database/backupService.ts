import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getDb } from '@/src/database/db';
import { BackupFile } from '@/src/types/finance';
import {
  APP_ID_BACKUP,
  BackupCategoriaV3,
  BackupContaV3,
  BackupRecorrenciaIgnoradaV3,
  BackupTransacaoV3,
  VERSAO_SCHEMA_BACKUP,
  prepararBackup,
} from '@/src/utils/backupFormat';
import { carimboDataHoraLocal, hojeISO } from '@/src/utils/dateLogic';

export interface BackupValidado {
  backup: BackupFile;
  resumo: {
    contas: number;
    categorias: number;
    transacoes: number;
  };
  versaoOriginal: number;
}

export interface SnapshotInfo {
  uri: string;
  nome: string;
  rotulo: string;
}

const MAX_SNAPSHOTS = 5;
const REGEX_SNAPSHOT = /^auto_(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})(\d{2})\.json$/;

function obterPastaBackups(): Directory {
  return new Directory(Paths.document, 'backups');
}

export async function montarBackupAtual(): Promise<BackupFile> {
  const db = await getDb();

  const [contas_cartoes, categorias, transacoes, recorrencias_ignoradas] = await Promise.all([
    db.getAllAsync<BackupContaV3>('SELECT * FROM contas_cartoes ORDER BY id ASC;'),
    db.getAllAsync<BackupCategoriaV3>('SELECT * FROM categorias ORDER BY id ASC;'),
    db.getAllAsync<BackupTransacaoV3>('SELECT * FROM transacoes ORDER BY id ASC;'),
    db.getAllAsync<BackupRecorrenciaIgnoradaV3>(
      'SELECT * FROM recorrencias_ignoradas ORDER BY id_recorrencia ASC, mes_referencia ASC;'
    ),
  ]);

  return {
    app: APP_ID_BACKUP,
    versao_schema: VERSAO_SCHEMA_BACKUP,
    data_exportacao: new Date().toISOString(),
    dados: {
      contas_cartoes,
      categorias,
      transacoes,
      recorrencias_ignoradas,
    },
  };
}

export async function exportarBackup(): Promise<string> {
  const payload = await montarBackupAtual();
  const nomeArquivo = `backup_financas_${hojeISO()}.json`;
  const arquivo = new File(Paths.cache, nomeArquivo);
  await arquivo.write(JSON.stringify(payload, null, 2));

  const disponivel = await Sharing.isAvailableAsync();
  if (!disponivel) {
    throw new Error('O compartilhamento nativo não está disponível neste dispositivo.');
  }

  await Sharing.shareAsync(arquivo.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Exportar Backup MyFin',
  });

  return arquivo.uri;
}

export function lerBackupDeConteudo(texto: string): BackupValidado {
  let parsed: unknown;
  try {
    parsed = JSON.parse(texto);
  } catch {
    throw new Error('O arquivo selecionado não é um JSON válido.');
  }

  const resultado = prepararBackup(parsed);
  if (!resultado.ok) {
    const limite = 5;
    const exibidos = resultado.erros.slice(0, limite);
    const restantes = resultado.erros.length - exibidos.length;
    const mensagem =
      restantes > 0
        ? `${exibidos.join('\n')}\n...e mais ${restantes} erro(s).`
        : exibidos.join('\n');
    throw new Error(mensagem);
  }

  return {
    backup: resultado.backup,
    versaoOriginal: resultado.versaoOriginal,
    resumo: {
      contas: resultado.backup.dados.contas_cartoes.length,
      categorias: resultado.backup.dados.categorias.length,
      transacoes: resultado.backup.dados.transacoes.length,
    },
  };
}

export async function selecionarEValidarBackup(): Promise<BackupValidado | null> {
  const resultado = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });

  if (resultado.canceled || !resultado.assets || resultado.assets.length === 0) {
    return null;
  }

  const asset = resultado.assets[0];
  const arquivo = new File(asset.uri);
  const conteudo = await arquivo.text();
  return lerBackupDeConteudo(conteudo);
}

export async function criarSnapshotAutomatico(): Promise<string> {
  const dir = obterPastaBackups();
  if (!dir.exists) {
    dir.create({ idempotent: true });
  }

  const nome = `auto_${carimboDataHoraLocal()}.json`;
  const arquivo = new File(dir, nome);
  const backup = await montarBackupAtual();
  await arquivo.write(JSON.stringify(backup));

  const arquivos = dir
    .list()
    .filter((item): item is File => item instanceof File && REGEX_SNAPSHOT.test(item.name))
    .sort((a, b) => b.name.localeCompare(a.name));

  for (const antigo of arquivos.slice(MAX_SNAPSHOTS)) {
    antigo.delete();
  }

  return arquivo.uri;
}

export function obterUltimoSnapshot(): SnapshotInfo | null {
  const dir = obterPastaBackups();
  if (!dir.exists) return null;

  const arquivos = dir
    .list()
    .filter((item): item is File => item instanceof File && REGEX_SNAPSHOT.test(item.name))
    .sort((a, b) => b.name.localeCompare(a.name));

  if (arquivos.length === 0) return null;

  const maisRecente = arquivos[0];
  const match = maisRecente.name.match(REGEX_SNAPSHOT);
  const rotulo = match
    ? `${match[3]}/${match[2]}/${match[1]} ${match[4]}:${match[5]}`
    : maisRecente.name;

  return {
    uri: maisRecente.uri,
    nome: maisRecente.name,
    rotulo,
  };
}

export async function importarBackup(
  backup: BackupFile,
  opcoes: { criarSnapshot?: boolean } = { criarSnapshot: true }
): Promise<void> {
  if (opcoes.criarSnapshot !== false) {
    await criarSnapshotAutomatico();
  }

  const db = await getDb();

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM recorrencias_ignoradas;');
    await db.runAsync('DELETE FROM transacoes;');
    await db.runAsync('DELETE FROM contas_cartoes;');
    await db.runAsync('DELETE FROM categorias;');

    for (const c of backup.dados.contas_cartoes) {
      await db.runAsync(
        `INSERT INTO contas_cartoes (id, nome, tipo, limite_centavos, dia_fechamento, dia_vencimento, cor)
         VALUES (?, ?, ?, ?, ?, ?, ?);`,
        [
          c.id,
          c.nome,
          c.tipo,
          c.limite_centavos,
          c.dia_fechamento,
          c.dia_vencimento,
          c.cor,
        ]
      );
    }

    for (const cat of backup.dados.categorias) {
      await db.runAsync(
        `INSERT INTO categorias (id, nome, tipo, icone, cor)
         VALUES (?, ?, ?, ?, ?);`,
        [cat.id, cat.nome, cat.tipo, cat.icone, cat.cor]
      );
    }

    for (const t of backup.dados.transacoes) {
      await db.runAsync(
        `INSERT INTO transacoes (
           id, descricao, valor_centavos, data_compra, mes_referencia, tipo,
           status_pago, fixa, id_conta_cartao, id_categoria,
           parcela_atual, total_parcelas, id_grupo_parcela, id_recorrencia
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          t.id,
          t.descricao,
          t.valor_centavos,
          t.data_compra,
          t.mes_referencia,
          t.tipo,
          t.status_pago,
          t.fixa,
          t.id_conta_cartao,
          t.id_categoria,
          t.parcela_atual,
          t.total_parcelas,
          t.id_grupo_parcela,
          t.id_recorrencia,
        ]
      );
    }

    for (const ig of backup.dados.recorrencias_ignoradas) {
      await db.runAsync(
        `INSERT INTO recorrencias_ignoradas (id_recorrencia, mes_referencia, encerrar_futuros)
         VALUES (?, ?, ?);`,
        [ig.id_recorrencia, ig.mes_referencia, ig.encerrar_futuros]
      );
    }
  });
}

export async function restaurarUltimoSnapshot(): Promise<void> {
  const ultimo = obterUltimoSnapshot();
  if (!ultimo) {
    throw new Error('Nenhuma cópia automática anterior encontrada.');
  }

  const arquivo = new File(ultimo.uri);
  const conteudo = await arquivo.text();
  const validado = lerBackupDeConteudo(conteudo);
  await importarBackup(validado.backup, { criarSnapshot: false });
}
