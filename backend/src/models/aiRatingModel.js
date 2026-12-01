// aiRatingModel.js — avaliação das respostas da Conect IA (👍/👎), migração 011.
// Guarda SÓ a nota, um motivo de lista fechada e quantos materiais a resposta citou. Nunca o texto da conversa.
// Antes da migração a tabela não existe: available() responde false e o chat não mostra os botões.
const { pool } = require('../config/db');

const REASONS = ['incorreta', 'confusa', 'generica', 'longa', 'outro'];
const MISSING = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);
let tabela = { exists: null, checkedAt: 0 };
const marcar = (v) => { tabela = { exists: v, checkedAt: Date.now() }; return v; };

// A tabela existe? (resultado guardado por 60 s, para não consultar a cada mensagem)
async function available() {
  if (tabela.exists !== null && Date.now() - tabela.checkedAt < 60000) return tabela.exists;
  try { await pool.query('SELECT 1 FROM ai_ratings LIMIT 1'); return marcar(true); }
  catch (e) { if (MISSING(e)) return marcar(false); throw e; }
}

// { messageId: { rating, reason } } das mensagens desta pessoa (só as avaliadas). Sem a tabela: null.
async function forMessages(userId, messageIds) {
  const ids = (messageIds || []).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (!(await available())) return null;
  if (!ids.length) return {};
  try {
    const [rows] = await pool.query('SELECT message_id, rating, reason FROM ai_ratings WHERE user_id = ? AND message_id IN (?)', [userId, ids]);
    return Object.fromEntries(rows.map((r) => [Number(r.message_id), { rating: Number(r.rating), reason: r.reason || null }]));
  } catch (e) { if (MISSING(e)) { marcar(false); return null; } throw e; }
}

// Grava (ou troca) a avaliação desta pessoa para a mensagem. rating 0 = remove a avaliação.
async function set(userId, messageId, { rating, reason, cited }) {
  try {
    if (rating === 0) {
      await pool.execute('DELETE FROM ai_ratings WHERE user_id = :userId AND message_id = :messageId', { userId, messageId });
    } else {
      await pool.execute(
        `INSERT INTO ai_ratings (user_id, message_id, rating, reason, cited) VALUES (:userId, :messageId, :rating, :reason, :cited)
         ON DUPLICATE KEY UPDATE rating = VALUES(rating), reason = VALUES(reason), cited = VALUES(cited)`,
        { userId, messageId, rating, reason: rating < 0 ? reason || null : null, cited: Math.min(255, Number(cited) || 0) });
    }
    marcar(true);
    return true;
  } catch (e) { if (MISSING(e)) { marcar(false); return false; } throw e; }
}

// A resposta foi regenerada: a nota antiga era sobre um texto que não existe mais. Remove só a nota desta mensagem.
async function clearForMessage(messageId) {
  try { await pool.execute('DELETE FROM ai_ratings WHERE message_id = :messageId', { messageId }); }
  catch (e) { if (!MISSING(e)) throw e; }
}

// Resumo para a administração: só contagens (nada de texto, nada de quem avaliou).
async function summary({ days = 30 } = {}) {
  if (!(await available())) return { available: false };
  const d = Math.max(1, Math.min(365, Number(days) || 30));
  const [[tot]] = await pool.query(
    `SELECT COALESCE(SUM(rating = 1), 0) AS up, COALESCE(SUM(rating = -1), 0) AS down,
            COALESCE(SUM(rating = 1 AND cited > 0), 0) AS up_cited, COALESCE(SUM(cited > 0), 0) AS with_cited
       FROM ai_ratings WHERE created_at >= NOW() - INTERVAL ? DAY`, [d]);
  const [[geral]] = await pool.query('SELECT COALESCE(SUM(rating = 1), 0) AS up, COALESCE(SUM(rating = -1), 0) AS down FROM ai_ratings');
  const [motivos] = await pool.query(
    `SELECT reason, COUNT(*) AS n FROM ai_ratings WHERE rating = -1 AND created_at >= NOW() - INTERVAL ? DAY GROUP BY reason ORDER BY n DESC`, [d]);
  const [porSemana] = await pool.query(
    `SELECT DATE_FORMAT(MIN(created_at), '%Y-%m-%d') AS inicio, COALESCE(SUM(rating = 1), 0) AS up, COALESCE(SUM(rating = -1), 0) AS down
       FROM ai_ratings WHERE created_at >= NOW() - INTERVAL 56 DAY GROUP BY YEARWEEK(created_at, 3) ORDER BY YEARWEEK(created_at, 3)`);
  const n = (x) => Number(x) || 0;
  return {
    available: true, days: d,
    period: { up: n(tot.up), down: n(tot.down), withCited: n(tot.with_cited), upWithCited: n(tot.up_cited) },
    allTime: { up: n(geral.up), down: n(geral.down) },
    reasons: motivos.map((r) => ({ reason: r.reason || 'sem_motivo', n: n(r.n) })),
    weeks: porSemana.map((w) => ({ start: w.inicio, up: n(w.up), down: n(w.down) })),
  };
}

module.exports = { REASONS, available, forMessages, set, clearForMessage, summary };
