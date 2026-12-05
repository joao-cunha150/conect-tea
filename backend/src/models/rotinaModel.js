// rotinaModel.js — Minha Rotina (rotinas visuais e suas atividades).
// Tabelas criadas por database/migracoes/013-minha-rotina.sql. Antes da migração elas não existem: as funções avisam com available:false.
// TODA consulta filtra por user_id: uma conta nunca lê nem altera a rotina de outra (o id sozinho não basta).
const { pool } = require('../config/db');
const missing = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);
class NaoMigrado extends Error {}
const safe = async (fn) => { try { return await fn(); } catch (e) { if (missing(e)) throw new NaoMigrado(); throw e; } };

const atividade = (r) => ({
  id: r.id, posicao: r.position, titulo: r.title, descricao: r.description || '', horario: r.time_at || '',
  icone: r.icon || '', imagem: r.image || '', concluida: !!r.done, concluidaEm: r.done_at || null,
});
const rotina = (r) => ({ id: r.id, titulo: r.title, periodo: r.period, criadaEm: r.created_at, atualizadaEm: r.updated_at });

// Lista (sem imagens, para ficar leve) com o progresso de cada rotina.
const list = (userId) => safe(async () => {
  const [rows] = await pool.execute(
    `SELECT r.id, r.title, r.period, r.created_at, r.updated_at,
            COUNT(s.id) AS total, COALESCE(SUM(s.done), 0) AS feitas
       FROM routines r LEFT JOIN routine_steps s ON s.routine_id = r.id AND s.user_id = r.user_id
      WHERE r.user_id = ? GROUP BY r.id ORDER BY r.updated_at DESC, r.id DESC`, [userId]);
  return rows.map((r) => ({ ...rotina(r), total: Number(r.total), feitas: Number(r.feitas) }));
});

const count = (userId) => safe(async () => {
  const [[r]] = await pool.execute('SELECT COUNT(*) AS n FROM routines WHERE user_id = ?', [userId]);
  return Number(r.n);
});

const get = (userId, id) => safe(async () => {
  const [[r]] = await pool.execute('SELECT * FROM routines WHERE id = ? AND user_id = ?', [id, userId]);
  if (!r) return null;
  const [steps] = await pool.execute('SELECT * FROM routine_steps WHERE routine_id = ? AND user_id = ? ORDER BY position, id', [id, userId]);
  return { ...rotina(r), atividades: steps.map(atividade) };
});

// Cria a rotina e, opcionalmente, as atividades iniciais (modelo ou cópia), tudo numa transação.
const create = (userId, { titulo, periodo }, atividades = []) => safe(async () => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.execute('INSERT INTO routines (user_id, title, period) VALUES (?, ?, ?)', [userId, titulo, periodo]);
    let pos = 0;
    for (const a of atividades) {
      await conn.execute('INSERT INTO routine_steps (routine_id, user_id, position, title, description, time_at, icon, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [res.insertId, userId, pos++, a.titulo, a.descricao || null, a.horario || null, a.icone || null, a.imagem || null]);
    }
    await conn.commit();
    return res.insertId;
  } catch (e) { await conn.rollback().catch(() => {}); throw e; } finally { conn.release(); }
});

const COLS_R = { titulo: 'title', periodo: 'period' };
const COLS_A = { titulo: 'title', descricao: 'description', horario: 'time_at', icone: 'icon', imagem: 'image' };
const sets = (dados, cols) => Object.keys(dados).filter((k) => cols[k]).map((k) => [cols[k], dados[k]]);

const update = (userId, id, dados) => safe(async () => {
  const s = sets(dados, COLS_R);
  const [res] = await pool.execute(`UPDATE routines SET ${s.map(([c]) => `${c} = ?`).join(', ')}, updated_at = NOW() WHERE id = ? AND user_id = ?`, [...s.map(([, v]) => v), id, userId]);
  return res.affectedRows > 0;
});

const remove = (userId, id) => safe(async () => {
  const [res] = await pool.execute('DELETE FROM routines WHERE id = ? AND user_id = ?', [id, userId]);
  return res.affectedRows > 0;
});

const touch = (userId, id) => pool.execute('UPDATE routines SET updated_at = NOW() WHERE id = ? AND user_id = ?', [id, userId]);

const countSteps = (userId, routineId) => safe(async () => {
  const [[r]] = await pool.execute('SELECT COUNT(*) AS n, COALESCE(MAX(position) + 1, 0) AS prox FROM routine_steps WHERE routine_id = ? AND user_id = ?', [routineId, userId]);
  return { n: Number(r.n), prox: Number(r.prox) };
});

const addStep = (userId, routineId, a, posicao) => safe(async () => {
  const [res] = await pool.execute('INSERT INTO routine_steps (routine_id, user_id, position, title, description, time_at, icon, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [routineId, userId, posicao, a.titulo, a.descricao || null, a.horario || null, a.icone || null, a.imagem || null]);
  await touch(userId, routineId);
  return res.insertId;
});

const updateStep = (userId, routineId, stepId, dados) => safe(async () => {
  const s = sets(dados, COLS_A);
  const [res] = await pool.execute(`UPDATE routine_steps SET ${s.map(([c]) => `${c} = ?`).join(', ')} WHERE id = ? AND routine_id = ? AND user_id = ?`,
    [...s.map(([, v]) => v), stepId, routineId, userId]);
  if (res.affectedRows) await touch(userId, routineId);
  return res.affectedRows > 0;
});

const setDone = (userId, routineId, stepId, done) => safe(async () => {
  const [res] = await pool.execute(`UPDATE routine_steps SET done = ?, done_at = ${done ? 'NOW()' : 'NULL'} WHERE id = ? AND routine_id = ? AND user_id = ?`,
    [done ? 1 : 0, stepId, routineId, userId]);
  if (res.affectedRows) await touch(userId, routineId);
  return res.affectedRows > 0;
});

const removeStep = (userId, routineId, stepId) => safe(async () => {
  const [res] = await pool.execute('DELETE FROM routine_steps WHERE id = ? AND routine_id = ? AND user_id = ?', [stepId, routineId, userId]);
  if (res.affectedRows) await touch(userId, routineId);
  return res.affectedRows > 0;
});

const reorder = (userId, routineId, ids) => safe(async () => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (let i = 0; i < ids.length; i++) await conn.execute('UPDATE routine_steps SET position = ? WHERE id = ? AND routine_id = ? AND user_id = ?', [i, ids[i], routineId, userId]);
    await conn.execute('UPDATE routines SET updated_at = NOW() WHERE id = ? AND user_id = ?', [routineId, userId]);
    await conn.commit();
  } catch (e) { await conn.rollback().catch(() => {}); throw e; } finally { conn.release(); }
});

// Reutilizar: desmarca todas as atividades para fazer a rotina de novo.
const restart = (userId, routineId) => safe(async () => {
  await pool.execute('UPDATE routine_steps SET done = 0, done_at = NULL WHERE routine_id = ? AND user_id = ?', [routineId, userId]);
  await touch(userId, routineId);
});

module.exports = { NaoMigrado, list, count, get, create, update, remove, countSteps, addStep, updateStep, setDone, removeStep, reorder, restart };
