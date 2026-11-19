const categoryModel = require('../models/categoryModel');
const v = require('../utils/validators');

async function list(req, res, next) {
  try { res.json({ categories: await categoryModel.list() }); } catch (err) { next(err); }
}
async function create(req, res, next) {
  try {
    const { name, slug, color, icon } = req.body || {};
    if (!name || !slug) return res.status(400).json({ error: 'Nome e slug são obrigatórios.' });
    const input = v.collect({
      name: v.text(name, 'O nome', { max: 100, required: true }),
      slug: v.text(slug, 'O slug', { max: 100, required: true }),
      color: v.text(color, 'A cor', { max: 20 }),
      icon: v.text(icon, 'O ícone', { max: 50 }),
    });
    if (input.error) return res.status(400).json({ error: input.error });
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(input.value.slug)) return res.status(400).json({ error: 'O slug deve usar só letras minúsculas, números e hífens.' });
    if (input.value.color && !/^#[0-9a-fA-F]{3,8}$/.test(input.value.color)) return res.status(400).json({ error: 'A cor deve estar no formato #RRGGBB.' });
    res.status(201).json({ id: await categoryModel.create(input.value) });
  } catch (err) { next(err); }
}
async function remove(req, res, next) {
  try { await categoryModel.remove(req.params.id); res.status(204).send(); } catch (err) { next(err); }
}

module.exports = { list, create, remove };
