const resourceModel = require('../models/resourceModel');
const favoriteModel = require('../models/favoriteModel');
const historyModel = require('../models/historyModel');
const v = require('../utils/validators');
const Formatos = require('../../../frontend/js/biblioteca-formatos.js');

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
  // metadados dos filtros da Biblioteca (migração 010). Antes dela, o model ignora estes campos.
  audiences: { col: 'meta_audiences', check: (x) => v.metaAudiences(x) },
  ageRange: { col: 'meta_age', check: v.metaOneOf(v.META_AGES, 'Faixa etária') },
  schoolStage: { col: 'meta_stage', check: v.metaOneOf(v.META_STAGES, 'Etapa de ensino') },
  institution: { col: 'meta_institution', check: (x) => v.text(x, 'Instituição', { max: 255 }) },
  language: { col: 'meta_language', check: v.metaOneOf(v.META_LANGS, 'Idioma') },
  freeAccess: { col: 'meta_free', check: (x) => v.metaFree(x) },
  // subformato (documentário, palestra, entrevista, e-book, guia…) — migração 014; vazio = deduzido pelo título
  format: { col: 'meta_format', check: (x) => Formatos.validar(x) },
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

// Quem pode mexer em um material: o administrador (qualquer um) ou o profissional que o criou (só os próprios).
// O papel vem do banco (middlewares/auth.js), nunca do token.
function canManage(user, resource) {
  if (!user || !resource) return false;
  if (user.role === 'admin') return true;
  return user.role === 'professional' && resource.author_id !== null && Number(resource.author_id) === Number(user.id);
}

async function getById(req, res, next) {
  try {
    const resource = await resourceModel.findById(req.params.id);
    // Material não publicado (rascunho) só aparece para quem pode editá-lo; para os demais ele "não existe".
    if (!resource || (!Number(resource.published) && !canManage(req.user, resource))) return res.status(404).json({ error: 'Recurso não encontrado.' });
    if (!Number(resource.published)) return res.json({ resource });   // prévia do rascunho: não conta visualização nem histórico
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
    // Profissional só edita (e publica/despublica) os materiais que ele mesmo criou.
    if (!canManage(req.user, existing)) return res.status(403).json({ error: 'Você só pode editar os materiais que você mesmo cadastrou.' });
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
    const resource = await resourceModel.findById(resourceId);
    if (!resource || (!Number(resource.published) && !canManage(req.user, resource))) return res.status(404).json({ error: 'Recurso não encontrado.' });
    const already = await favoriteModel.isFavorite(req.user.id, resourceId);
    if (already) { await favoriteModel.remove(req.user.id, resourceId); return res.json({ favorited: false }); }
    await favoriteModel.add(req.user.id, resourceId);
    res.json({ favorited: true });
  } catch (err) { next(err); }
}

// GET /api/resources/meta-options — listas aceitas nos metadados e se o banco já tem as colunas (migração 010).
async function metaOptions(req, res, next) {
  try {
    res.json({ available: await resourceModel.hasMetaColumns(), audiences: v.META_AUDIENCES, ages: v.META_AGES, stages: v.META_STAGES, languages: v.META_LANGS });
  } catch (err) { next(err); }
}

// GET /api/resources/manage?scope=drafts|all|mine&search=&page=&limit=
//  - profissional: SEMPRE só os próprios materiais (publicados e rascunhos), qualquer que seja o scope pedido;
//  - admin: drafts (padrão) = todos os rascunhos; all = todos; mine = os que ele criou.
async function manage(req, res, next) {
  try {
    const paging = v.parsePaging(req.query, { defaultLimit: 20, maxLimit: 100 });
    if (paging.error) return res.status(400).json({ error: paging.error });
    const search = v.queryText(req.query.search, { max: 100 });
    if (search.error) return res.status(400).json({ error: search.error });
    const pedido = req.query.scope || (req.user.role === 'admin' ? 'drafts' : 'mine');
    if (!['drafts', 'all', 'mine'].includes(pedido)) return res.status(400).json({ error: 'Escopo inválido.' });
    const scope = req.user.role === 'admin' ? pedido : 'mine';
    const filtros = { authorId: scope === 'mine' ? req.user.id : null, onlyDrafts: scope === 'drafts', search: search.value };
    const [resources, total] = await Promise.all([
      resourceModel.listManage({ ...filtros, limit: paging.limit, offset: paging.offset }),
      resourceModel.countManage(filtros),
    ]);
    res.json({ scope, resources, total, page: paging.page, limit: paging.limit, pages: Math.max(1, Math.ceil(total / paging.limit)) });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove, toggleFavorite, metaOptions, manage };
