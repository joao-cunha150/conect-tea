// Comunicador visual: cartões próprios e preferências por conta (requireAuth).
// Regras de validação em frontend/js/comunicador-dados.js (o MESMO arquivo do navegador), sempre aplicadas aqui.
// Cartão de outra conta responde 404 (não revela se existe).
const C = require('../../../frontend/js/comunicador-dados.js');
const m = require('../models/comunicadorModel');
const v = require('../utils/validators');

const NOT_MIGRATED = 'O Comunicador ainda não pode salvar cartões neste banco (falta rodar a migração 014).';
const corpo = (req) => (v.isPlainObject(req.body) ? req.body : {});
const acao = (fn) => async (req, res, next) => {
  try { await fn(req, res); } catch (e) { if (e instanceof m.NaoMigrado) return res.status(503).json({ error: NOT_MIGRATED }); next(e); }
};
const tudo = async (userId) => ({ available: true, limites: C.LIMITES, cartoes: await m.cards(userId), preferencias: await m.prefs(userId) });

const get = async (req, res, next) => {
  try { res.json(await tudo(req.user.id)); }
  catch (e) { if (e instanceof m.NaoMigrado) return res.json({ available: false, limites: C.LIMITES, cartoes: [], preferencias: { escondidos: [], frases: [], velocidade: 1 } }); next(e); }
};

const addCard = acao(async (req, res) => {
  const r = C.validarCartao(corpo(req));
  if (r.erro) return res.status(400).json({ error: r.erro });
  if (await m.count(req.user.id) >= C.LIMITES.cartoes) return res.status(409).json({ error: `Você pode ter até ${C.LIMITES.cartoes} cartões próprios.` });
  const id = await m.addCard(req.user.id, r.valor);
  res.status(201).json(await m.card(req.user.id, id));
});

const updateCard = acao(async (req, res) => {
  const r = C.validarCartao(corpo(req), { parcial: true });
  if (r.erro) return res.status(400).json({ error: r.erro });
  const id = Number(req.params.id);
  if (!await m.card(req.user.id, id)) return res.status(404).json({ error: 'Cartão não encontrado.' });
  await m.updateCard(req.user.id, id, r.valor);
  res.json(await m.card(req.user.id, id));
});

// Remove o cartão e o tira das frases salvas (frases que ficarem vazias somem).
const removeCard = acao(async (req, res) => {
  const id = Number(req.params.id);
  if (!await m.removeCard(req.user.id, id)) return res.status(404).json({ error: 'Cartão não encontrado.' });
  const p = await m.prefs(req.user.id);
  const frases = p.frases.map((f) => f.filter((x) => String(x) !== String(id))).filter((f) => f.length);
  if (frases.length !== p.frases.length || frases.some((f, i) => f.length !== p.frases[i].length)) await m.savePrefs(req.user.id, { frases });
  res.status(204).end();
});

// Nova ordem dos cartões próprios de UMA categoria: { categoria, ids } (todos os daquela categoria, uma vez cada).
const reorder = acao(async (req, res) => {
  const b = corpo(req);
  if (!C.categoria(b.categoria)) return res.status(400).json({ error: 'Categoria inválida.' });
  const atuais = (await m.cards(req.user.id)).filter((c) => c.categoria === b.categoria).map((c) => c.id);
  const ids = Array.isArray(b.ids) ? b.ids.map(String) : null;
  if (!ids || ids.length !== atuais.length || new Set(ids).size !== ids.length || ids.some((id) => !atuais.includes(id))) {
    return res.status(400).json({ error: 'Envie todos os cartões da categoria, uma vez cada.' });
  }
  await m.reorder(req.user.id, ids.map(Number));
  res.json(await tudo(req.user.id));
});

const savePrefs = acao(async (req, res) => {
  const proprios = (await m.cards(req.user.id)).map((c) => c.id);
  const r = C.validarPreferencias(corpo(req), proprios);
  if (r.erro) return res.status(400).json({ error: r.erro });
  await m.savePrefs(req.user.id, r.valor);
  res.json(await tudo(req.user.id));
});

module.exports = { get, addCard, updateCard, removeCard, reorder, savePrefs };
