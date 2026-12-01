const categoryModel = require('../models/categoryModel');
const v = require('../utils/validators');

async function list(req, res, next) {
  try { res.json({ categories: await categoryModel.list() }); } catch (err) { next(err); }
}

// GET /api/admin/categories — temas com a quantidade de materiais (administração).
async function listAdmin(req, res, next) {
  try { res.json({ categories: await categoryModel.listWithCounts() }); } catch (err) { next(err); }
}

function validar(body, { comSlug }) {
  const { name, slug, color, icon } = body || {};
  const input = v.collect({
    name: v.text(name, 'O nome', { max: 100, required: true }),
    ...(comSlug ? { slug: v.text(slug, 'O slug', { max: 100, required: true }) } : {}),
    color: v.text(color, 'A cor', { max: 20 }),
    icon: v.text(icon, 'O ícone', { max: 50 }),
  });
  if (input.error) return input;
  if (comSlug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(input.value.slug)) return { error: 'O slug deve usar só letras minúsculas, números e hífens.' };
  if (input.value.color && !/^#[0-9a-fA-F]{6}$/.test(input.value.color)) return { error: 'A cor deve estar no formato #RRGGBB.' };
  return input;
}

async function create(req, res, next) {
  try {
    const { name, slug } = req.body || {};
    if (!name || !slug) return res.status(400).json({ error: 'Nome e slug são obrigatórios.' });
    const input = validar(req.body, { comSlug: true });
    if (input.error) return res.status(400).json({ error: input.error });
    res.status(201).json({ id: await categoryModel.create(input.value) });
  } catch (err) { next(err); }
}

// PUT /api/categories/:id — muda nome, cor e ícone (o slug fica, para não quebrar links).
async function update(req, res, next) {
  try {
    const atual = await categoryModel.findById(req.params.id);
    if (!atual) return res.status(404).json({ error: 'Tema não encontrado.' });
    const input = validar(req.body, { comSlug: false });
    if (input.error) return res.status(400).json({ error: input.error });
    await categoryModel.update(atual.id, input.value);
    res.json({ category: await categoryModel.findById(atual.id) });
  } catch (err) { next(err); }
}

// DELETE /api/categories/:id — só remove tema VAZIO. Com materiais, recusa (antes os materiais ficavam sem tema em silêncio).
async function remove(req, res, next) {
  try {
    const atual = await categoryModel.findById(req.params.id);
    if (!atual) return res.status(404).json({ error: 'Tema não encontrado.' });
    const n = await categoryModel.countResources(atual.id);
    if (n > 0) return res.status(409).json({ error: `Este tema tem ${n} ${n === 1 ? 'material' : 'materiais'}. Mude-os para outro tema antes de remover.`, materiais: n });
    await categoryModel.remove(atual.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { list, listAdmin, create, update, remove };
