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

// Metadados da Biblioteca (migração 010) e formato (migração 014). Antes delas as colunas não existem: grava sem elas.
// nivel: 2 = meta_* e meta_format, 1 = só meta_* (010), 0 = sem metadados. Rechecado a cada minuto.
let metaColumns = { nivel: 2, checkedAt: 0 };
const BAD_FIELD = (e) => e && (e.code === 'ER_BAD_FIELD_ERROR' || e.errno === 1054);
const META_COLS = { audiences: 'meta_audiences', ageRange: 'meta_age', schoolStage: 'meta_stage', institution: 'meta_institution', language: 'meta_language', freeAccess: 'meta_free' };
const metaParams = (data) => Object.fromEntries([...Object.keys(META_COLS), 'format'].map((k) => [k, data[k] === undefined || data[k] === '' ? null : data[k]]));
// fns = [comFormato, comMeta, semMeta]: tenta do nível mais completo que o banco aceita para baixo.
async function comMeta(...fns) {
  let n = Date.now() - metaColumns.checkedAt > 60000 ? 2 : metaColumns.nivel;
  for (; n > 0; n--) {
    try { const r = await fns[2 - n](); metaColumns = { nivel: n, checkedAt: Date.now() }; return r; }
    catch (e) { if (!BAD_FIELD(e)) throw e; }
  }
  metaColumns = { nivel: 0, checkedAt: Date.now() };
  return fns[2]();
}

async function create(data) {
  const base = {
    title: data.title, summary: data.summary || null, content: data.content || null, type: data.type || 'artigo',
    categoryId: data.categoryId || null, coverUrl: data.coverUrl || null, externalUrl: data.externalUrl || null,
    readMinutes: data.readMinutes || 5, authorId: data.authorId, published: data.published === undefined ? 1 : data.published,
  };
  const [result] = await comMeta(
    () => pool.execute(
      `INSERT INTO resources (title, summary, content, type, category_id, cover_url, external_url, read_minutes, author_id, published,
         meta_audiences, meta_age, meta_stage, meta_institution, meta_language, meta_free, meta_format)
       VALUES (:title, :summary, :content, :type, :categoryId, :coverUrl, :externalUrl, :readMinutes, :authorId, :published,
         :audiences, :ageRange, :schoolStage, :institution, :language, :freeAccess, :format)`, { ...base, ...metaParams(data) }),
    () => pool.execute(
      `INSERT INTO resources (title, summary, content, type, category_id, cover_url, external_url, read_minutes, author_id, published,
         meta_audiences, meta_age, meta_stage, meta_institution, meta_language, meta_free)
       VALUES (:title, :summary, :content, :type, :categoryId, :coverUrl, :externalUrl, :readMinutes, :authorId, :published,
         :audiences, :ageRange, :schoolStage, :institution, :language, :freeAccess)`, { ...base, ...metaParams(data) }),
    () => pool.execute(
      `INSERT INTO resources (title, summary, content, type, category_id, cover_url, external_url, read_minutes, author_id, published)
       VALUES (:title, :summary, :content, :type, :categoryId, :coverUrl, :externalUrl, :readMinutes, :authorId, :published)`, base));
  return result.insertId;
}

async function update(id, data) {
  const base = {
    title: data.title, summary: data.summary || null, content: data.content || null, type: data.type || 'artigo',
    categoryId: data.categoryId || null, coverUrl: data.coverUrl || null, externalUrl: data.externalUrl || null,
    readMinutes: data.readMinutes || 5, published: data.published === undefined ? 1 : data.published, id,
  };
  await comMeta(
    () => pool.execute(
      `UPDATE resources SET title = :title, summary = :summary, content = :content, type = :type, category_id = :categoryId,
        cover_url = :coverUrl, external_url = :externalUrl, read_minutes = :readMinutes, published = :published,
        meta_audiences = :audiences, meta_age = :ageRange, meta_stage = :schoolStage, meta_institution = :institution,
        meta_language = :language, meta_free = :freeAccess, meta_format = :format WHERE id = :id`, { ...base, ...metaParams(data) }),
    () => pool.execute(
      `UPDATE resources SET title = :title, summary = :summary, content = :content, type = :type, category_id = :categoryId,
        cover_url = :coverUrl, external_url = :externalUrl, read_minutes = :readMinutes, published = :published,
        meta_audiences = :audiences, meta_age = :ageRange, meta_stage = :schoolStage, meta_institution = :institution,
        meta_language = :language, meta_free = :freeAccess WHERE id = :id`, { ...base, ...metaParams(data) }),
    () => pool.execute(
      `UPDATE resources SET title = :title, summary = :summary, content = :content, type = :type, category_id = :categoryId,
        cover_url = :coverUrl, external_url = :externalUrl, read_minutes = :readMinutes, published = :published WHERE id = :id`, base));
}

// ---------- Gestão (admin e profissionais) ----------
// filtros: authorId (só deste autor), onlyDrafts (só não publicados), search (título).
function filtroGestao({ authorId, onlyDrafts, search }) {
  const where = [], values = [];
  if (authorId) { where.push('r.author_id = ?'); values.push(authorId); }
  if (onlyDrafts) where.push('r.published = 0');
  if (search) { where.push('r.title LIKE ?'); values.push(`%${String(search).replace(/[\\%_]/g, (c) => '\\' + c)}%`); }
  return { sql: where.length ? 'WHERE ' + where.join(' AND ') : '', values };
}
async function listManage({ authorId, onlyDrafts, search, limit = 20, offset = 0 } = {}) {
  const f = filtroGestao({ authorId, onlyDrafts, search });
  const [rows] = await pool.query(
    `SELECT r.id, r.title, r.type, r.published, r.created_at, r.updated_at, r.author_id, r.category_id,
            c.name AS category_name, u.name AS author_name
       FROM resources r LEFT JOIN categories c ON c.id = r.category_id LEFT JOIN users u ON u.id = r.author_id
      ${f.sql} ORDER BY r.updated_at DESC, r.id DESC LIMIT ? OFFSET ?`, [...f.values, Number(limit), Number(offset)]);
  return rows;
}
async function countManage(filtros = {}) {
  const f = filtroGestao(filtros);
  const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM resources r ${f.sql}`, f.values);
  return Number(rows[0].total);
}
// O banco já tem as colunas de metadados (migração 010)? Usa e atualiza o MESMO estado de comMeta (nivel 0–2).
async function hasMetaColumns() {
  if (metaColumns.checkedAt && Date.now() - metaColumns.checkedAt < 60000) return metaColumns.nivel >= 1;
  const [rows] = await pool.query("SHOW COLUMNS FROM resources WHERE Field IN ('meta_audiences', 'meta_format')");
  const campos = rows.map((r) => r.Field);
  metaColumns = { nivel: campos.includes('meta_format') && campos.includes('meta_audiences') ? 2 : campos.includes('meta_audiences') ? 1 : 0, checkedAt: Date.now() };
  return metaColumns.nivel >= 1;
}

async function remove(id) { await pool.execute('DELETE FROM resources WHERE id = :id', { id }); }
async function incrementViews(id) { await pool.execute('UPDATE resources SET views = views + 1 WHERE id = :id', { id }); }
async function countAll() { const [rows] = await pool.execute('SELECT COUNT(*) as total FROM resources'); return rows[0].total; }

// Palavras comuns que não ajudam a achar material (e "autismo/TEA" casariam com quase tudo).
const STOP = new Set(('para como que com uma uns umas dos das nos nas por mais mas sua seu suas seus ele ela eles elas isso essa esse esta este aqui ali muito muita ' +
  'pode posso preciso quero queria gostaria sobre quando onde qual quais fazer faço fazem ajudar ajuda tem ter ser está estou são foi vai vou também ainda já só então ' +
  'autismo autista autistas espectro transtorno tea meu minha meus minhas filho filha pessoa pessoas coisa coisas ' +
  'tudo nada bem bom boa dia tarde noite olá ola obrigado obrigada tchau oque sim não nao gente alguém alguem').split(' '));

// Sem acentos e em minúsculas, para comparar "comunicação" com "comunicacao" (o MySQL já ignora acentos no LIKE).
const fold = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Materiais da Biblioteca que combinam com um texto livre (usado pela IA para citar materiais REAIS).
async function suggestForText(text, limit = 4) {
  const words = [...new Set(String(text || '').toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4 && !STOP.has(w)))]
    .sort((a, b) => b.length - a.length).slice(0, 6);
  if (!words.length) return [];
  const conds = words.map(() => '(r.title LIKE ? OR r.summary LIKE ?)').join(' OR ');
  const params = words.flatMap((w) => [`%${w}%`, `%${w}%`]);
  const [rows] = await pool.query(
    `SELECT r.id, r.title, r.summary, r.type, c.name AS category_name FROM resources r LEFT JOIN categories c ON c.id = r.category_id
     WHERE r.published = 1 AND (${conds}) LIMIT 80`, params);
  // Pontua só quando a palavra aparece no INÍCIO de uma palavra do título (2) ou do resumo (1): "rotina" casa com
  // "rotinas", mas "tudo" não casa com "estudo". O LIKE acima só pré-seleciona candidatos.
  const res = words.map((w) => new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(fold(w))}`, 'u'));
  const score = (r) => { const t = fold(r.title), s = fold(r.summary); return res.reduce((n, re) => n + (re.test(t) ? 2 : 0) + (re.test(s) ? 1 : 0), 0); };
  return rows.map((r) => ({ r, s: score(r) })).filter((x) => x.s >= 2).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.r);
}

module.exports = { suggestForText, list, findById, create, update, remove, incrementViews, countAll, listManage, countManage, hasMetaColumns };
