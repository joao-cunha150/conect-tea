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

// Palavras comuns que não ajudam a achar material (e "autismo/TEA" casariam com quase tudo).
const STOP = new Set(('para como que com uma uns umas dos das nos nas por mais mas sua seu suas seus ele ela eles elas isso essa esse esta este aqui ali muito muita ' +
  'pode posso preciso quero queria gostaria sobre quando onde qual quais fazer faço fazem ajudar ajuda tem ter ser está estou são foi vai vou também ainda já só então ' +
  'autismo autista autistas espectro transtorno tea meu minha meus minhas filho filha pessoa pessoas coisa coisas').split(' '));

// Materiais da Biblioteca que combinam com um texto livre (usado pela IA para citar materiais REAIS).
async function suggestForText(text, limit = 4) {
  const words = [...new Set(String(text || '').toLowerCase().normalize('NFC').split(/[^p{L}p{N}]+/u).filter((w) => w.length >= 4 && !STOP.has(w)))]
    .sort((a, b) => b.length - a.length).slice(0, 6);
  if (!words.length) return [];
  const conds = words.map(() => '(r.title LIKE ? OR r.summary LIKE ?)').join(' OR ');
  const params = words.flatMap((w) => [`%${w}%`, `%${w}%`]);
  const [rows] = await pool.query(
    `SELECT r.id, r.title, r.summary, r.type, c.name AS category_name FROM resources r LEFT JOIN categories c ON c.id = r.category_id
     WHERE r.published = 1 AND (${conds}) LIMIT 80`, params);
  const score = (r) => words.reduce((n, w) => n + (r.title.toLowerCase().includes(w) ? 2 : 0) + ((r.summary || '').toLowerCase().includes(w) ? 1 : 0), 0);
  return rows.map((r) => ({ r, s: score(r) })).filter((x) => x.s >= 2).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.r);
}

module.exports = { suggestForText, list, findById, create, update, remove, incrementViews, countAll };
