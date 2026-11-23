// meModel.js — perfil de uso, preferências de leitura, atividades, conquistas e opiniões.
// Tabelas criadas por database/migracoes/006-perfil-evolucao-opiniao.sql. Antes da migração elas não existem: as funções avisam com available:false.
const { pool } = require('../config/db');
const missing = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);
const safe = async (fn, fallback) => { try { return await fn(); } catch (e) { if (missing(e)) return fallback; throw e; } };

// ---------- perfil ----------
const getProfile = (userId) => safe(async () => {
  const [rows] = await pool.execute('SELECT onboarding, role_choice, interests FROM user_profile WHERE user_id = :userId', { userId });
  return { available: true, row: rows[0] || null };
}, { available: false, row: null });
const startProfile = (userId) => safe(async () => { await pool.execute("INSERT IGNORE INTO user_profile (user_id, onboarding) VALUES (:userId, 'pending')", { userId }); return true; }, false);
const saveProfile = (userId, { onboarding, role, interests }) => safe(async () => {
  await pool.execute(
    `INSERT INTO user_profile (user_id, onboarding, role_choice, interests) VALUES (:userId, :onboarding, :role, :interests)
     ON DUPLICATE KEY UPDATE onboarding = VALUES(onboarding), role_choice = VALUES(role_choice), interests = VALUES(interests)`,
    { userId, onboarding, role: role || null, interests: interests.join(',') });
  return true;
}, false);

// ---------- preferências de leitura ----------
const getAccess = (userId) => safe(async () => {
  const [rows] = await pool.execute('SELECT line_spacing, letter_spacing, simple_reading FROM user_access_prefs WHERE user_id = :userId', { userId });
  return { available: true, row: rows[0] || null };
}, { available: false, row: null });
const saveAccess = (userId, v) => safe(async () => {
  await pool.execute(
    `INSERT INTO user_access_prefs (user_id, line_spacing, letter_spacing, simple_reading) VALUES (:userId, :lineSpacing, :letterSpacing, :simpleReading)
     ON DUPLICATE KEY UPDATE line_spacing = VALUES(line_spacing), letter_spacing = VALUES(letter_spacing), simple_reading = VALUES(simple_reading)`,
    { userId, lineSpacing: v.lineSpacing, letterSpacing: v.letterSpacing, simpleReading: v.simpleReading ? 1 : 0 });
  return true;
}, false);

// ---------- atividades ----------
const recentActivity = (userId, kind, ref, minutes) => safe(async () => {
  const [[r]] = await pool.execute(`SELECT COUNT(*) n FROM user_activity WHERE user_id = :userId AND kind = :kind AND ref = :ref AND created_at > (NOW() - INTERVAL ${Number(minutes)} MINUTE)`, { userId, kind, ref });
  return r.n;
}, 0);
const addActivity = (userId, kind, ref) => safe(async () => { await pool.execute('INSERT INTO user_activity (user_id, kind, ref) VALUES (:userId, :kind, :ref)', { userId, kind, ref }); return true; }, false);
const hasActivity = (userId, kind, ref) => safe(async () => { const [[r]] = await pool.execute('SELECT COUNT(*) n FROM user_activity WHERE user_id = :userId AND kind = :kind AND ref = :ref', { userId, kind, ref }); return r.n > 0; }, false);
const removeLastActivity = (userId, kind, ref) => safe(async () => { await pool.execute('DELETE FROM user_activity WHERE user_id = :userId AND kind = :kind AND ref = :ref', { userId, kind, ref }); return true; }, false);

// ---------- resumo da evolução (tudo calculado de registros reais desta conta) ----------
async function evolution(userId) {
  const q = async (sql, params, fallback) => safe(async () => (await pool.execute(sql, params))[0], fallback);
  const tools = await q("SELECT ref, COUNT(*) AS n, MIN(created_at) AS first_at, MAX(created_at) AS last_at FROM user_activity WHERE user_id = :userId AND kind = 'tool' GROUP BY ref ORDER BY last_at DESC", { userId }, []);
  const tasks = await q("SELECT ref, MIN(created_at) AS done_at FROM user_activity WHERE user_id = :userId AND kind = 'task' GROUP BY ref ORDER BY done_at DESC", { userId }, []);
  const goalsSaved = await q("SELECT MIN(created_at) AS first_at, MAX(created_at) AS last_at, COUNT(*) AS n FROM user_activity WHERE user_id = :userId AND kind = 'goals'", { userId }, [{ n: 0 }]);
  const goals = await q('SELECT goal_id FROM user_plan_goals WHERE user_id = :userId', { userId }, []);
  const seen = await q('SELECT COUNT(DISTINCT resource_id) AS n, MIN(viewed_at) AS first_at FROM history WHERE user_id = :userId', { userId }, [{ n: 0 }]);
  const seenRecent = await q('SELECT r.id, r.title, r.type, MAX(h.viewed_at) AS viewed_at FROM history h JOIN resources r ON r.id = h.resource_id WHERE h.user_id = :userId GROUP BY r.id, r.title, r.type ORDER BY viewed_at DESC LIMIT 5', { userId }, []);
  const favs = await q('SELECT COUNT(*) AS n, MIN(created_at) AS first_at FROM favorites WHERE user_id = :userId', { userId }, [{ n: 0 }]);
  const favRecent = await q('SELECT r.id, r.title, r.type, f.created_at FROM favorites f JOIN resources r ON r.id = f.resource_id WHERE f.user_id = :userId ORDER BY f.created_at DESC LIMIT 5', { userId }, []);
  const own = await q("SELECT id, text, created_at FROM user_milestones WHERE user_id = :userId AND kind = 'own' ORDER BY created_at DESC, id DESC", { userId }, []);
  const hidden = await q("SELECT ref FROM user_milestones WHERE user_id = :userId AND kind = 'hidden'", { userId }, []);
  return { tools, tasks, goalsSaved: goalsSaved[0], goals: goals.map((g) => g.goal_id), seen: seen[0], seenRecent, favs: favs[0], favRecent, own, hidden: hidden.map((h) => h.ref) };
}

// ---------- conquistas ----------
const countOwn = (userId) => safe(async () => (await pool.execute("SELECT COUNT(*) n FROM user_milestones WHERE user_id = :userId AND kind = 'own'", { userId }))[0][0].n, 0);
const addOwn = (userId, text) => safe(async () => { const [r] = await pool.execute("INSERT INTO user_milestones (user_id, kind, text) VALUES (:userId, 'own', :text)", { userId, text }); return r.insertId; }, null);
const removeOwn = (userId, id) => safe(async () => { const [r] = await pool.execute("DELETE FROM user_milestones WHERE id = :id AND user_id = :userId AND kind = 'own'", { id, userId }); return r.affectedRows; }, 0);
const hideAuto = (userId, ref) => safe(async () => { const [[x]] = await pool.execute("SELECT COUNT(*) n FROM user_milestones WHERE user_id = :userId AND kind = 'hidden' AND ref = :ref", { userId, ref }); if (!x.n) await pool.execute("INSERT INTO user_milestones (user_id, kind, ref) VALUES (:userId, 'hidden', :ref)", { userId, ref }); return true; }, false);
const showAuto = (userId, ref) => safe(async () => { await pool.execute("DELETE FROM user_milestones WHERE user_id = :userId AND kind = 'hidden' AND ref = :ref", { userId, ref }); return true; }, false);

// ---------- opiniões ----------
const addFeedback = (userId, f) => safe(async () => {
  const [r] = await pool.execute('INSERT INTO feedback (user_id, kind, target, page, rating, comment) VALUES (:userId, :kind, :target, :page, :rating, :comment)',
    { userId, kind: f.kind, target: f.target || null, page: f.page || null, rating: f.rating || null, comment: f.comment || null });
  return r.insertId;
}, null);
const feedbackCounts = (userId) => safe(async () => {
  const [[a]] = await pool.execute('SELECT COUNT(*) n FROM feedback WHERE user_id = :userId AND created_at > (NOW() - INTERVAL 10 MINUTE)', { userId });
  const [[b]] = await pool.execute('SELECT COUNT(*) n FROM feedback WHERE user_id = :userId AND created_at > (NOW() - INTERVAL 24 HOUR)', { userId });
  return { tenMin: a.n, day: b.n };
}, { tenMin: 0, day: 0 });
const feedbackMine = (userId) => safe(async () => (await pool.execute('SELECT id, kind, target, page, rating, comment, status, created_at FROM feedback WHERE user_id = :userId ORDER BY created_at DESC, id DESC LIMIT 50', { userId }))[0], []);
const feedbackAll = ({ status, kind, limit = 100 }) => safe(async () => {
  const where = []; const p = {};
  if (status) { where.push('f.status = :status'); p.status = status; }
  if (kind) { where.push('f.kind = :kind'); p.kind = kind; }
  const [rows] = await pool.query(
    `SELECT f.id, f.kind, f.target, f.page, f.rating, f.comment, f.status, f.created_at, u.name AS user_name FROM feedback f JOIN users u ON u.id = f.user_id
     ${where.length ? 'WHERE ' + where.map((w) => w.replace(':status', '?').replace(':kind', '?')).join(' AND ') : ''} ORDER BY f.created_at DESC, f.id DESC LIMIT ?`,
    [...(status ? [status] : []), ...(kind ? [kind] : []), Number(limit)]);
  return rows;
}, null);
const feedbackSummary = () => safe(async () => {
  const [byKind] = await pool.query('SELECT kind, COUNT(*) AS n, ROUND(AVG(rating),2) AS avg_rating FROM feedback GROUP BY kind');
  const [byStatus] = await pool.query('SELECT status, COUNT(*) AS n FROM feedback GROUP BY status');
  return { byKind, byStatus };
}, null);
const feedbackSetStatus = (id, status) => safe(async () => (await pool.execute('UPDATE feedback SET status = :status WHERE id = :id', { id, status }))[0].affectedRows, 0);

module.exports = { getProfile, startProfile, saveProfile, getAccess, saveAccess, recentActivity, addActivity, hasActivity, removeLastActivity, evolution, countOwn, addOwn, removeOwn, hideAuto, showAuto, addFeedback, feedbackCounts, feedbackMine, feedbackAll, feedbackSummary, feedbackSetStatus };
