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

// Materiais ligados a um tema (para o administrador ver antes de editar ou remover). Inclui rascunhos.
async function listResources(id) {
  const [rows] = await pool.execute(
    `SELECT r.id, r.title, r.type, r.published, r.updated_at, u.name AS author_name
       FROM resources r LEFT JOIN users u ON u.id = r.author_id
      WHERE r.category_id = :id ORDER BY r.published DESC, r.title ASC LIMIT 1000`, { id });
  return rows.map((r) => ({ ...r, published: Number(r.published) }));
}

async function countConversations(id) {
  const [rows] = await pool.execute('SELECT COUNT(*) AS n FROM conversations WHERE category_id = :id', { id });
  return Number(rows[0].n);
}

// Outro tema com o mesmo nome ou o mesmo slug (comparação sem diferenciar maiúsculas).
async function findDuplicate({ name, slug }, exceptId = 0) {
  const [rows] = await pool.execute(
    'SELECT id, name, slug FROM categories WHERE id <> :exceptId AND (LOWER(name) = LOWER(:name) OR (:slug IS NOT NULL AND slug = :slug)) LIMIT 1',
    { exceptId: Number(exceptId) || 0, name, slug: slug || null });
  return rows[0] || null;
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

// Remove um tema TRANSFERINDO antes tudo o que está ligado a ele (materiais e conversas da Conect IA) para outro tema.
// Tudo numa transação: ou os materiais mudam de tema E o tema some, ou nada acontece. Nenhum material é excluído.
async function removeWithTransfer(id, destinoId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [temas] = await conn.execute('SELECT id FROM categories WHERE id IN (:id, :destinoId) FOR UPDATE', { id, destinoId });
    if (temas.length !== 2) { await conn.rollback(); return null; }
    const [mat] = await conn.execute('UPDATE resources SET category_id = :destinoId WHERE category_id = :id', { id, destinoId });
    const [conv] = await conn.execute('UPDATE conversations SET category_id = :destinoId WHERE category_id = :id', { id, destinoId });
    await conn.execute('DELETE FROM categories WHERE id = :id', { id });
    await conn.commit();
    return { materiais: mat.affectedRows, conversas: conv.affectedRows };
  } catch (err) {
    try { await conn.rollback(); } catch (_) { /* conexão perdida: o banco desfaz sozinho */ }
    throw err;
  } finally { conn.release(); }
}

module.exports = { list, listWithCounts, findById, countResources, listResources, countConversations, findDuplicate, create, update, remove, removeWithTransfer };
