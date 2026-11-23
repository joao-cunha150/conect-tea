// careModel.js — temas do plano e pessoa de confiança (Modo crise). Tabelas criadas por database/migracoes/005-plano-aviso-confianca.sql.
// Antes da migração as tabelas não existem: as funções avisam com { available:false } em vez de quebrar a API.
const crypto = require('crypto');
const { pool } = require('../config/db');

const missing = (err) => err && (err.code === 'ER_NO_SUCH_TABLE' || err.errno === 1146);
const hashEmail = (email) => crypto.createHash('sha256').update(String(email).trim().toLowerCase()).digest('hex');

async function getGoals(userId) {
  try { const [rows] = await pool.execute('SELECT goal_id FROM user_plan_goals WHERE user_id = :userId ORDER BY created_at, goal_id', { userId }); return { available: true, goals: rows.map((r) => r.goal_id) }; }
  catch (e) { if (missing(e)) return { available: false, goals: [] }; throw e; }
}
async function setGoals(userId, goals) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute('DELETE FROM user_plan_goals WHERE user_id = ?', [userId]);
    for (const g of goals) await conn.execute('INSERT INTO user_plan_goals (user_id, goal_id) VALUES (?, ?)', [userId, g]);
    await conn.commit(); return { available: true };
  } catch (e) { await conn.rollback().catch(() => {}); if (missing(e)) return { available: false }; throw e; }
  finally { conn.release(); }
}

async function getContact(userId) {
  try {
    const [rows] = await pool.execute('SELECT contact_name, contact_email, sender_name, consent_at FROM trusted_contacts WHERE user_id = :userId', { userId });
    return { available: true, contact: rows[0] || null };
  } catch (e) { if (missing(e)) return { available: false, contact: null }; throw e; }
}
async function saveContact(userId, { contactName, contactEmail, senderName }) {
  try {
    await pool.execute(
      `INSERT INTO trusted_contacts (user_id, contact_name, contact_email, sender_name, consent_at) VALUES (:userId, :contactName, :contactEmail, :senderName, NOW())
       ON DUPLICATE KEY UPDATE contact_name = VALUES(contact_name), contact_email = VALUES(contact_email), sender_name = VALUES(sender_name), consent_at = NOW()`,
      { userId, contactName, contactEmail, senderName });
    return { available: true };
  } catch (e) { if (missing(e)) return { available: false }; throw e; }
}
async function removeContact(userId) {
  try { await pool.execute('DELETE FROM trusted_contacts WHERE user_id = :userId', { userId }); return { available: true }; }
  catch (e) { if (missing(e)) return { available: false }; throw e; }
}

// Limites de envio (anti-abuso). Conta todas as tentativas, aceitas ou não, para não dar para martelar o provedor.
async function alertUsage(userId, email) {
  const h = hashEmail(email);
  const [[u10]] = await pool.execute("SELECT COUNT(*) n, MAX(created_at) last FROM crisis_alerts WHERE user_id = :userId AND created_at > (NOW() - INTERVAL 10 MINUTE)", { userId });
  const [[uDay]] = await pool.execute("SELECT COUNT(*) n FROM crisis_alerts WHERE user_id = :userId AND created_at > (NOW() - INTERVAL 24 HOUR)", { userId });
  const [[rDay]] = await pool.execute("SELECT COUNT(*) n FROM crisis_alerts WHERE recipient_hash = :h AND created_at > (NOW() - INTERVAL 24 HOUR)", { h });
  return { last10min: u10.n, userDay: uDay.n, recipientDay: rDay.n };
}
async function logAlert(userId, email, { status, providerId, failure }) {
  await pool.execute('INSERT INTO crisis_alerts (user_id, recipient_hash, status, provider_id, failure) VALUES (:userId, :h, :status, :providerId, :failure)',
    { userId, h: hashEmail(email), status, providerId: providerId || null, failure: failure ? String(failure).slice(0, 40) : null });
}

module.exports = { getGoals, setGoals, getContact, saveContact, removeContact, alertUsage, logAlert };
