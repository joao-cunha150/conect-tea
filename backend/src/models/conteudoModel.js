// conteudoModel.js — progresso da pessoa nas páginas de conteúdo (Central de Conhecimento, Situações do Cotidiano,
// Famílias e Educadores): favorito, visitas, "já li" e quando abriu. Tabela user_content (migração 014).
// Só guarda ids de conteúdo (nada de texto livre). TODA consulta filtra por user_id.
const { pool } = require('../config/db');
const missing = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);
class NaoMigrado extends Error {}
const safe = async (fn) => { try { return await fn(); } catch (e) { if (missing(e)) throw new NaoMigrado(); throw e; } };

const item = (r) => ({ tipo: r.kind, ref: r.ref, favorito: !!r.favorite, visitas: Number(r.visits), concluido: !!r.done,
  primeiroEm: r.first_at, ultimoEm: r.last_at, concluidoEm: r.done_at || null });

const list = (userId) => safe(async () => {
  const [rows] = await pool.execute('SELECT * FROM user_content WHERE user_id = ? ORDER BY last_at DESC, ref', [userId]);
  return rows.map(item);
});

const get = (userId, tipo, ref) => safe(async () => {
  const [[r]] = await pool.execute('SELECT * FROM user_content WHERE user_id = ? AND kind = ? AND ref = ?', [userId, tipo, ref]);
  return r ? item(r) : null;
});

// Abriu a página: cria o registro ou soma uma visita (o contador para em 65000).
const visit = (userId, tipo, ref) => safe(async () => {
  await pool.execute(
    `INSERT INTO user_content (user_id, kind, ref, visits) VALUES (?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE visits = LEAST(visits + 1, 65000), last_at = NOW()`, [userId, tipo, ref]);
  return get(userId, tipo, ref);
});

// Favorito e/ou concluído. Cria o registro se ainda não existir (sem contar visita).
const mark = (userId, tipo, ref, { favorito, concluido }) => safe(async () => {
  const fav = favorito === undefined ? null : (favorito ? 1 : 0);
  const done = concluido === undefined ? null : (concluido ? 1 : 0);
  await pool.execute(
    `INSERT INTO user_content (user_id, kind, ref, favorite, done, done_at) VALUES (?, ?, ?, COALESCE(?, 0), COALESCE(?, 0), IF(? = 1, NOW(), NULL))
     ON DUPLICATE KEY UPDATE favorite = COALESCE(?, favorite),
                             done_at = CASE WHEN ? IS NULL THEN done_at WHEN ? = 1 THEN COALESCE(done_at, NOW()) ELSE NULL END,
                             done = COALESCE(?, done)`,
    [userId, tipo, ref, fav, done, done, fav, done, done, done]);
  return get(userId, tipo, ref);
});

// Limpa o histórico (visitas e "já li"); os favoritos continuam.
const clearHistory = (userId) => safe(async () => {
  await pool.execute('DELETE FROM user_content WHERE user_id = ? AND favorite = 0', [userId]);
  await pool.execute('UPDATE user_content SET visits = 0, done = 0, done_at = NULL WHERE user_id = ?', [userId]);
});

module.exports = { NaoMigrado, list, get, visit, mark, clearHistory };
