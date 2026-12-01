const { pool } = require('../config/db');

async function list() {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY name ASC');
  return rows;
}

// Para a administração: cada tema com a contagem de materiais (publicados e rascunhos).
async function listWithCounts() {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.slug, c.color, c.icon,
            COUNT(r.id) AS total, COALESCE(SUM(r.published = 1), 0) AS publicados
       FROM categories c LEFT JOIN resources r ON r.category_id = c.id
      GROUP BY c.id, c.name, c.slug, c.color, c.icon ORDER BY c.name ASC`);
  return rows.map((r) => ({ ...r, total: Number(r.total), publicados: Number(r.publicados) }));
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM categories WHERE id = :id LIMIT 1', { id });
  return rows[0] || null;
}

async function countResources(id) {
  const [rows] = await pool.execute('SELECT COUNT(*) AS n FROM resources WHERE category_id = :id', { id });
  return Number(rows[0].n);
}

async function create({ name, slug, color, icon }) {
  const [result] = await pool.execute('INSERT INTO categories (name, slug, color, icon) VALUES (:name, :slug, :color, :icon)', { name, slug, color: color || '#5A93E0', icon: icon || null });
  return result.insertId;
}

// O slug não muda (ele aparece em links da Biblioteca, como ?categoria=rotina); só nome, cor e ícone.
async function update(id, { name, color, icon }) {
  await pool.execute('UPDATE categories SET name = :name, color = :color, icon = :icon WHERE id = :id', { name, color: color || '#5A93E0', icon: icon || null, id });
}

async function remove(id) { await pool.execute('DELETE FROM categories WHERE id = :id', { id }); }

module.exports = { list, listWithCounts, findById, countResources, create, update, remove };
