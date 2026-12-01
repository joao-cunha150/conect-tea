const { pool } = require('../config/db');

// Abrir o MESMO material de novo em até 30 minutos só atualiza a data da visita (não cria outra linha): evita que a
// tabela cresça a cada recarga de página. Todas as telas usam material distinto + data mais recente, então nada muda nelas.
async function record(userId, resourceId) {
  const [r] = await pool.execute(
    `UPDATE history SET viewed_at = NOW()
      WHERE user_id = :userId AND resource_id = :resourceId AND viewed_at > (NOW() - INTERVAL 30 MINUTE)
      ORDER BY id DESC LIMIT 1`, { userId, resourceId });
  if (r.affectedRows) return;
  await pool.execute('INSERT INTO history (user_id, resource_id) VALUES (:userId, :resourceId)', { userId, resourceId });
}
async function listByUser(userId, { limit = 30 } = {}) {
  const [rows] = await pool.query(
    // Um item por material (visita mais recente): antes a lista repetia o mesmo material a cada vez que era aberto.
    `SELECT MAX(h.id) AS history_id, MAX(h.viewed_at) AS viewed_at, r.*, c.name AS category_name, c.slug AS category_slug, c.color AS category_color
     FROM history h JOIN resources r ON r.id = h.resource_id LEFT JOIN categories c ON c.id = r.category_id
     WHERE h.user_id = ? GROUP BY r.id, c.id ORDER BY viewed_at DESC, history_id DESC LIMIT ?`,
    [userId, Number(limit)]
  );
  return rows;
}
async function clear(userId) { await pool.execute('DELETE FROM history WHERE user_id = :userId', { userId }); }

module.exports = { record, listByUser, clear };
