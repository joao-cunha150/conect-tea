const resourceModel = require('../models/resourceModel');
const favoriteModel = require('../models/favoriteModel');
const historyModel = require('../models/historyModel');
const v = require('../utils/validators');

// Campos aceitos em criar/editar recurso: nome na API, coluna no banco e regra de validação.
const FIELDS = {
  title: { col: 'title', check: (x) => v.text(x, 'Título', { max: 200, required: true }) },
  summary: { col: 'summary', check: (x) => v.text(x, 'Resumo', { max: 500 }) },
  content: { col: 'content', check: (x) => v.text(x, 'Conteúdo', { max: 200000 }) },
  type: { col: 'type', check: (x) => v.oneOf(x, 'Tipo', v.RESOURCE_TYPES) },
  categoryId: { col: 'category_id', check: (x) => (x === null || x === '' ? { value: null } : v.integer(x, 'Categoria')) },
  coverUrl: { col: 'cover_url', check: (x) => v.link(x, 'Link da capa', { max: 255 }) },
  externalUrl: { col: 'external_url', check: (x) => v.link(x, 'Link externo', { max: 600 }) },
  // 0/vazio mantém o comportamento antigo (vira o padrão de 5 minutos).
  readMinutes: { col: 'read_minutes', check: (x) => (x === null || x === '' || x === 0 ? { value: 5 } : v.integer(x, 'Tempo de leitura', { max: 1000 })) },
  published: { col: 'published', check: (x) => v.flag(x, 'Publicado') },
};
const DEFAULTS = { type: 'artigo', readMinutes: 5, published: 1 };

// Monta os dados do recurso. Em edição (existing != null), campos AUSENTES do corpo mantêm o valor atual
// — assim um PUT parcial não apaga resumo/conteúdo/links nem despublica/publica sem querer.
function buildResource(body, existing) {
  if (!v.isPlainObject(body)) return { error: 'Corpo da requisição inválido.' };
  const data = {};
  for (const [key, field] of Object.entries(FIELDS)) {
    if (v.has(body, key)) {
      const r = field.check(body[key]);
      if (r.error) return { error: r.error };
      data[key] = r.value;
    } else if (existing) data[key] = existing[field.col];
    else data[key] = DEFAULTS[key] === undefined ? null : DEFAULTS[key];
  }
  if (!data.title) return { error: 'Título é obrigatório.' };
  return { data };
}

async function list(req, res, next) {
  try {
    const paging = v.parsePaging(req.query, { defaultLimit: 12, maxLimit: 500 });
    if (paging.error) return res.status(400).json({ error: paging.error });
    const search = v.queryText(req.query.search);
    const categoria = v.queryText(req.query.categoria, { max: 60 });
    const tipo = v.queryText(req.query.tipo, { max: 20 });
    const invalid = [search, categoria, tipo].find((q) => q.error);
    if (invalid) return res.status(400).json({ error: invalid.error });
    const resources = await resourceModel.list({ search: search.value, categorySlug: categoria.value, type: tipo.value, limit: paging.limit, offset: paging.offset });
    res.json({ resources, page: paging.page, limit: paging.limit });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const resource = await resourceModel.findById(req.params.id);
    if (!resource) return res.status(404).json({ error: 'Recurso não encontrado.' });
    await resourceModel.incrementViews(resource.id);
    if (req.user) await historyModel.record(req.user.id, resource.id);
    res.json({ resource });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const built = buildResource(req.body, null);
    if (built.error) return res.status(400).json({ error: built.error });
    const id = await resourceModel.create({ ...built.data, authorId: req.user.id });
    res.status(201).json({ resource: await resourceModel.findById(id) });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const existing = await resourceModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Recurso não encontrado.' });
    const built = buildResource(req.body, existing);
    if (built.error) return res.status(400).json({ error: built.error });
    await resourceModel.update(req.params.id, built.data);
    res.json({ resource: await resourceModel.findById(req.params.id) });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try { await resourceModel.remove(req.params.id); res.status(204).send(); } catch (err) { next(err); }
}

async function toggleFavorite(req, res, next) {
  try {
    const resourceId = req.params.id;
    if (!(await resourceModel.findById(resourceId))) return res.status(404).json({ error: 'Recurso não encontrado.' });
    const already = await favoriteModel.isFavorite(req.user.id, resourceId);
    if (already) { await favoriteModel.remove(req.user.id, resourceId); return res.json({ favorited: false }); }
    await favoriteModel.add(req.user.id, resourceId);
    res.json({ favorited: true });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove, toggleFavorite };
