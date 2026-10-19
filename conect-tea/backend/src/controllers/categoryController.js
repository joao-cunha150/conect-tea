const categoryModel = require('../models/categoryModel');

async function list(req, res, next) {
  try { res.json({ categories: await categoryModel.list() }); } catch (err) { next(err); }
}
async function create(req, res, next) {
  try {
    const { name, slug, color, icon } = req.body;
    if (!name || !slug) return res.status(400).json({ error: 'Nome e slug são obrigatórios.' });
    res.status(201).json({ id: await categoryModel.create({ name, slug, color, icon }) });
  } catch (err) { next(err); }
}
async function remove(req, res, next) {
  try { await categoryModel.remove(req.params.id); res.status(204).send(); } catch (err) { next(err); }
}

module.exports = { list, create, remove };
