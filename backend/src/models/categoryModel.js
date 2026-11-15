const { pool } = require('../config/db');

async function list() {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY name ASC');
  return rows;
}
async function create({ name, slug, color, icon }) {
  const [result] = await pool.execute('INSERT INTO categories (name, slug, color, icon) VALUES (:name, :slug, :color, :icon)', { name, slug, color: color || '#5A93E0', icon: icon || null });
  return result.insertId;
}
async function remove(id) { await pool.execute('DELETE FROM categories WHERE id = :id', { id }); }

module.exports = { list, create, remove };
