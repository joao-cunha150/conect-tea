const resourceModel = require('../models/resourceModel');
const favoriteModel = require('../models/favoriteModel');
const historyModel = require('../models/historyModel');

async function list(req, res, next) {
  try {
    const { search, categoria, tipo, page = 1, limit = 12 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const resources = await resourceModel.list({ search, categorySlug: categoria, type: tipo, limit, offset });
    res.json({ resources, page: Number(page), limit: Number(limit) });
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
    const { title, summary, content, type, categoryId, coverUrl, externalUrl, readMinutes, published } = req.body;
    if (!title) return res.status(400).json({ error: 'Título é obrigatório.' });
    const id = await resourceModel.create({ title, summary, content, type, categoryId, coverUrl, externalUrl, readMinutes, published, authorId: req.user.id });
    res.status(201).json({ resource: await resourceModel.findById(id) });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const existing = await resourceModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Recurso não encontrado.' });
    await resourceModel.update(req.params.id, req.body);
    res.json({ resource: await resourceModel.findById(req.params.id) });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try { await resourceModel.remove(req.params.id); res.status(204).send(); } catch (err) { next(err); }
}

async function toggleFavorite(req, res, next) {
  try {
    const resourceId = req.params.id;
    const already = await favoriteModel.isFavorite(req.user.id, resourceId);
    if (already) { await favoriteModel.remove(req.user.id, resourceId); return res.json({ favorited: false }); }
    await favoriteModel.add(req.user.id, resourceId);
    res.json({ favorited: true });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove, toggleFavorite };
