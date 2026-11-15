const { pool } = require('../config/db');

async function add(userId, resourceId) {
  await pool.execute('INSERT IGNORE INTO favorites (user_id, resource_id) VALUES (:userId, :resourceId)', { userId, resourceId });
}
async function remove(userId, resourceId) {
  await pool.execute('DELETE FROM favorites WHERE user_id = :userId AND resource_id = :resourceId', { userId, resourceId });
}
async function listByUser(userId) {
  const [rows] = await pool.execute(
    `SELECT r.*, c.name AS category_name, c.slug AS category_slug, c.color AS category_color, f.created_at AS favorited_at
     FROM favorites f JOIN resources r ON r.id = f.resource_id LEFT JOIN categories c ON c.id = r.category_id
     WHERE f.user_id = :userId ORDER BY f.created_at DESC`,
    { userId }
  );
  return rows;
}
async function isFavorite(userId, resourceId) {
  const [rows] = await pool.execute('SELECT 1 FROM favorites WHERE user_id = :userId AND resource_id = :resourceId LIMIT 1', { userId, resourceId });
  return rows.length > 0;
}

module.exports = { add, remove, listByUser, isFavorite };
