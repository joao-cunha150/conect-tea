const { pool } = require('../config/db');

// Antes da migração (database/migracoes/001-notificacoes.js) a tabela pode não existir: nesse caso a API
// responde "não persistido" em vez de quebrar, e o frontend segue usando o armazenamento local.
const isMissingTable = (err) => err && (err.code === 'ER_NO_SUCH_TABLE' || err.errno === 1146);

async function listRead(userId) {
  try {
    const [rows] = await pool.execute('SELECT notification_id FROM notification_reads WHERE user_id = :userId', { userId });
    return { available: true, ids: rows.map((r) => r.notification_id) };
  } catch (err) {
    if (isMissingTable(err)) return { available: false, ids: [] };
    throw err;
  }
}

// Marca como lidas (idempotente: ids já lidos são ignorados).
async function markRead(userId, ids) {
  if (!ids.length) return { available: true };
  try {
    const placeholders = ids.map(() => '(?, ?)').join(', ');
    await pool.query(`INSERT IGNORE INTO notification_reads (user_id, notification_id) VALUES ${placeholders}`, ids.flatMap((id) => [userId, id]));
    return { available: true };
  } catch (err) {
    if (isMissingTable(err)) return { available: false };
    throw err;
  }
}

module.exports = { listRead, markRead };
