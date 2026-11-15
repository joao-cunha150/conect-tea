const { pool } = require('../config/db');

async function create(userId, { title, categoryId } = {}) {
  const [result] = await pool.execute(
    'INSERT INTO conversations (user_id, title, category_id) VALUES (:userId, :title, :categoryId)',
    { userId, title: title || 'Nova conversa', categoryId: categoryId || null }
  );
  return result.insertId;
}
async function listByUser(userId) {
  const [rows] = await pool.execute('SELECT * FROM conversations WHERE user_id = :userId ORDER BY updated_at DESC', { userId });
  return rows;
}
async function findById(id, userId) {
  const [rows] = await pool.execute('SELECT * FROM conversations WHERE id = :id AND user_id = :userId LIMIT 1', { id, userId });
  return rows[0] || null;
}
async function rename(id, userId, title) {
  await pool.execute('UPDATE conversations SET title = :title WHERE id = :id AND user_id = :userId', { title, id, userId });
}
async function touch(id) { await pool.execute('UPDATE conversations SET updated_at = NOW() WHERE id = :id', { id }); }
async function remove(id, userId) { await pool.execute('DELETE FROM conversations WHERE id = :id AND user_id = :userId', { id, userId }); }

module.exports = { create, listByUser, findById, rename, touch, remove };
