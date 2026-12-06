// comunicadorModel.js — Comunicador visual: cartões próprios e preferências da pessoa (migração 014).
// TODA consulta filtra por user_id: uma conta nunca lê nem altera os cartões de outra.
const { pool } = require('../config/db');
const missing = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);
class NaoMigrado extends Error {}
const safe = async (fn) => { try { return await fn(); } catch (e) { if (missing(e)) throw new NaoMigrado(); throw e; } };

const cartao = (r) => ({ id: String(r.id), categoria: r.category, texto: r.text, simbolo: r.symbol || '', imagem: r.image || '', posicao: r.position, criadoEm: r.created_at });
const lista = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
const json = (s, padrao) => { try { const v = JSON.parse(s); return Array.isArray(v) ? v : padrao; } catch (_) { return padrao; } };

const cards = (userId) => safe(async () => {
  const [rows] = await pool.execute('SELECT * FROM communicator_cards WHERE user_id = ? ORDER BY category, position, id', [userId]);
  return rows.map(cartao);
});
const card = (userId, id) => safe(async () => {
  const [[r]] = await pool.execute('SELECT * FROM communicator_cards WHERE id = ? AND user_id = ?', [id, userId]);
  return r ? cartao(r) : null;
});
const count = (userId) => safe(async () => {
  const [[r]] = await pool.execute('SELECT COUNT(*) AS n FROM communicator_cards WHERE user_id = ?', [userId]);
  return Number(r.n);
});
const addCard = (userId, c) => safe(async () => {
  const [[p]] = await pool.execute('SELECT COALESCE(MAX(position) + 1, 0) AS prox FROM communicator_cards WHERE user_id = ? AND category = ?', [userId, c.categoria]);
  const [res] = await pool.execute('INSERT INTO communicator_cards (user_id, category, text, symbol, image, position) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, c.categoria, c.texto, c.simbolo || null, c.imagem || null, Number(p.prox)]);
  return res.insertId;
});
const COLS = { categoria: 'category', texto: 'text', simbolo: 'symbol', imagem: 'image' };
const updateCard = (userId, id, dados) => safe(async () => {
  const s = Object.keys(dados).filter((k) => COLS[k]).map((k) => [COLS[k], dados[k] || null]);
  if (!s.length) return true;
  const [res] = await pool.execute(`UPDATE communicator_cards SET ${s.map(([c]) => `${c} = ?`).join(', ')} WHERE id = ? AND user_id = ?`, [...s.map(([, v]) => v), id, userId]);
  return res.affectedRows > 0;
});
const removeCard = (userId, id) => safe(async () => {
  const [res] = await pool.execute('DELETE FROM communicator_cards WHERE id = ? AND user_id = ?', [id, userId]);
  return res.affectedRows > 0;
});
const reorder = (userId, ids) => safe(async () => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (let i = 0; i < ids.length; i++) await conn.execute('UPDATE communicator_cards SET position = ? WHERE id = ? AND user_id = ?', [i, ids[i], userId]);
    await conn.commit();
  } catch (e) { await conn.rollback().catch(() => {}); throw e; } finally { conn.release(); }
});

const prefs = (userId) => safe(async () => {
  const [[r]] = await pool.execute('SELECT * FROM communicator_prefs WHERE user_id = ?', [userId]);
  return { escondidos: lista(r && r.hidden), frases: json(r && r.phrases, []), velocidade: r ? Number(r.voice_rate) : 1 };
});
const savePrefs = (userId, p) => safe(async () => {
  const atual = await prefs(userId);
  const n = { ...atual, ...p };
  await pool.execute(
    `INSERT INTO communicator_prefs (user_id, hidden, phrases, voice_rate) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE hidden = VALUES(hidden), phrases = VALUES(phrases), voice_rate = VALUES(voice_rate)`,
    [userId, n.escondidos.join(',') || null, n.frases.length ? JSON.stringify(n.frases) : null, n.velocidade]);
  return n;
});

module.exports = { NaoMigrado, cards, card, count, addCard, updateCard, removeCard, reorder, prefs, savePrefs };
