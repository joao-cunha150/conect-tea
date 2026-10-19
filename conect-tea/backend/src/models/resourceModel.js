const { pool } = require('../config/db');

async function list({ search, categorySlug, type, limit = 12, offset = 0 } = {}) {
  const clauses = ['r.published = 1'];
  const values = [];
  if (search) { clauses.push('(r.title LIKE ? OR r.summary LIKE ?)'); values.push(`%${search}%`, `%${search}%`); }
  if (categorySlug && categorySlug !== 'todos') { clauses.push('c.slug = ?'); values.push(categorySlug); }
  if (type) { clauses.push('r.type = ?'); values.push(type); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `SELECT r.*, c.name AS category_name, c.slug AS category_slug, c.color AS category_color
     FROM resources r LEFT JOIN categories c ON c.id = r.category_id
     ${where} ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
    [...values, Number(limit), Number(offset)]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT r.*, c.name AS category_name, c.slug AS category_slug, c.color AS category_color
     FROM resources r LEFT JOIN categories c ON c.id = r.category_id WHERE r.id = :id LIMIT 1`,
    { id }
  );
  return rows[0] || null;
}

async function create(data) {
  const [result] = await pool.execute(
    `INSERT INTO resources (title, summary, content, type, category_id, cover_url, external_url, read_minutes, author_id, published)
     VALUES (:title, :summary, :content, :type, :categoryId, :coverUrl, :externalUrl, :readMinutes, :authorId, :published)`,
    {
      title: data.title, summary: data.summary || null, content: data.content || null, type: data.type || 'artigo',
      categoryId: data.categoryId || null, coverUrl: data.coverUrl || null, externalUrl: data.externalUrl || null,
      readMinutes: data.readMinutes || 5, authorId: data.authorId, published: data.published === undefined ? 1 : data.published,
    }
  );
  return result.insertId;
}

async function update(id, data) {
  await pool.execute(
    `UPDATE resources SET title = :title, summary = :summary, content = :content, type = :type, category_id = :categoryId,
      cover_url = :coverUrl, external_url = :externalUrl, read_minutes = :readMinutes, published = :published WHERE id = :id`,
    {
      title: data.title, summary: data.summary || null, content: data.content || null, type: data.type || 'artigo',
      categoryId: data.categoryId || null, coverUrl: data.coverUrl || null, externalUrl: data.externalUrl || null,
      readMinutes: data.readMinutes || 5, published: data.published === undefined ? 1 : data.published, id,
    }
  );
}

async function remove(id) { await pool.execute('DELETE FROM resources WHERE id = :id', { id }); }
async function incrementViews(id) { await pool.execute('UPDATE resources SET views = views + 1 WHERE id = :id', { id }); }
async function countAll() { const [rows] = await pool.execute('SELECT COUNT(*) as total FROM resources'); return rows[0].total; }

module.exports = { list, findById, create, update, remove, incrementViews, countAll };
