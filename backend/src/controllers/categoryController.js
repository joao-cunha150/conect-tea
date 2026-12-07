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

// GET /api/admin/categories/:id/resources — materiais (publicados e rascunhos) e conversas ligados ao tema.
async function resources(req, res, next) {
  try {
    const atual = await categoryModel.findById(req.params.id);
    if (!atual) return res.status(404).json({ error: 'Tema não encontrado.' });
    const [lista, conversas] = await Promise.all([categoryModel.listResources(atual.id), categoryModel.countConversations(atual.id)]);
    res.json({ category: { id: atual.id, name: atual.name, slug: atual.slug, color: atual.color }, resources: lista, conversas });
  } catch (err) { next(err); }
}

const duplicadoMsg = (d, slug) => (slug && d.slug === slug ? `Já existe um tema com o endereço “${d.slug}”.` : `Já existe um tema chamado “${d.name}”.`);

async function create(req, res, next) {
  try {
    const { name, slug } = req.body || {};
    if (!name || !slug) return res.status(400).json({ error: 'Nome e slug são obrigatórios.' });
    const input = validar(req.body, { comSlug: true });
    if (input.error) return res.status(400).json({ error: input.error });
    const dup = await categoryModel.findDuplicate(input.value);
    if (dup) return res.status(409).json({ error: duplicadoMsg(dup, input.value.slug) });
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
    const dup = await categoryModel.findDuplicate({ name: input.value.name }, atual.id);
    if (dup) return res.status(409).json({ error: duplicadoMsg(dup) });
    await categoryModel.update(atual.id, input.value);
    res.json({ category: await categoryModel.findById(atual.id) });
  } catch (err) { next(err); }
}

// DELETE /api/categories/:id[?transferirPara=ID]
//   · tema VAZIO: remove (conversas da Conect IA ligadas a ele ficam sem tema, ou vão para o destino, se houver).
//   · tema com materiais: só remove com um tema de destino; os materiais (e as conversas) são TRANSFERIDOS
//     antes, numa única transação. Nunca exclui material e nunca deixa material sem tema em silêncio.
async function remove(req, res, next) {
  try {
    const atual = await categoryModel.findById(req.params.id);
    if (!atual) return res.status(404).json({ error: 'Tema não encontrado.' });
    const bruto = (req.query && req.query.transferirPara) ?? (req.body && req.body.transferirPara);
    const n = await categoryModel.countResources(atual.id);
    if (bruto === undefined || bruto === null || bruto === '') {
      if (n > 0) return res.status(409).json({ error: `Este tema tem ${n} ${n === 1 ? 'material' : 'materiais'}. Escolha para qual tema eles vão antes de remover.`, materiais: n });
      await categoryModel.remove(atual.id);
      return res.status(204).send();
    }
    const destinoId = Number(bruto);
    if (!Number.isInteger(destinoId) || destinoId < 1) return res.status(400).json({ error: 'Tema de destino inválido.' });
    if (destinoId === Number(atual.id)) return res.status(400).json({ error: 'Escolha um tema de destino diferente do tema que será removido.' });
    if (!(await categoryModel.findById(destinoId))) return res.status(404).json({ error: 'Tema de destino não encontrado.' });
    const r = await categoryModel.removeWithTransfer(atual.id, destinoId);
    if (!r) return res.status(409).json({ error: 'Um dos temas mudou enquanto a remoção era feita. Atualize a página e tente de novo.' });
    res.json({ removido: atual.id, transferidoPara: destinoId, ...r });
  } catch (err) { next(err); }
}

module.exports = { list, listAdmin, resources, create, update, remove };
