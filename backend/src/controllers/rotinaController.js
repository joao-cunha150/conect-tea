// Minha Rotina: rotinas visuais por conta (requireAuth).
// As regras de validação ficam em frontend/js/rotina-dados.js (o MESMO arquivo que o navegador usa) e são SEMPRE aplicadas aqui.
// Toda operação carrega antes a rotina filtrando por req.user.id: rotina de outra conta responde 404 (não revela se existe).
const MinhaRotina = require('../../../frontend/js/rotina-dados.js');
const rot = require('../models/rotinaModel');
const v = require('../utils/validators');

const NOT_MIGRATED = 'A Minha Rotina ainda não foi habilitada no banco (falta rodar a migração 013-minha-rotina.sql).';
const NAO_ENCONTRADA = 'Rotina não encontrada.';
const { LIMITES } = MinhaRotina;
const corpo = (req) => (v.isPlainObject(req.body) ? req.body : {});
const comProgresso = (r) => ({ ...r, progresso: MinhaRotina.progresso(r.atividades) });

// Envolve cada ação: trata "tabela ainda não existe" (503) e erros inesperados.
const acao = (fn) => async (req, res, next) => {
  try { await fn(req, res); } catch (e) { if (e instanceof rot.NaoMigrado) return res.status(503).json({ error: NOT_MIGRATED }); next(e); }
};
// Carrega a rotina da conta ou responde 404.
async function minha(req, res) {
  const r = await rot.get(req.user.id, Number(req.params.id));
  if (!r) res.status(404).json({ error: NAO_ENCONTRADA });
  return r;
}
const devolver = async (req, res, status = 200) => res.status(status).json(comProgresso(await rot.get(req.user.id, Number(req.params.id))));

const list = acao(async (req, res) => {
  const rotinas = (await rot.list(req.user.id)).map((r) => ({ ...r, progresso: MinhaRotina.progresso(Array.from({ length: r.total }, (_, i) => ({ concluida: i < r.feitas }))) }));
  res.json({ available: true, limite: LIMITES.rotinas, rotinas });
});

// Disponibilidade sem erro (a página usa para mostrar o aviso de "ainda não habilitado" sem quebrar).
const status = async (req, res, next) => {
  try { await rot.count(req.user.id); res.json({ available: true }); }
  catch (e) { if (e instanceof rot.NaoMigrado) return res.json({ available: false }); next(e); }
};

const get = acao(async (req, res) => { const r = await minha(req, res); if (r) res.json(comProgresso(r)); });

// Criar: do zero ({titulo, periodo}), a partir de um modelo ({modelo:'manha'}) ou copiando uma rotina sua ({copiarDe: id}).
const create = acao(async (req, res) => {
  const b = corpo(req);
  if (await rot.count(req.user.id) >= LIMITES.rotinas) return res.status(409).json({ error: `Você pode ter até ${LIMITES.rotinas} rotinas. Exclua uma que não usa mais.` });
  let base = { titulo: b.titulo, periodo: b.periodo }, atividades = [];
  if (b.modelo !== undefined) {
    const m = typeof b.modelo === 'string' ? MinhaRotina.modelo(b.modelo) : null;
    if (!m) return res.status(400).json({ error: 'Modelo inválido.' });
    base = { titulo: b.titulo === undefined ? m.titulo : b.titulo, periodo: m.periodo };
    atividades = m.atividades;
  } else if (b.copiarDe !== undefined) {
    const id = v.parseId(b.copiarDe);
    const origem = id && await rot.get(req.user.id, id);
    if (!origem) return res.status(404).json({ error: NAO_ENCONTRADA });
    base = { titulo: b.titulo === undefined ? `${origem.titulo} (cópia)`.slice(0, LIMITES.titulo) : b.titulo, periodo: origem.periodo };
    atividades = origem.atividades;
  }
  const r = MinhaRotina.validarRotina(base);
  if (r.erro) return res.status(400).json({ error: r.erro });
  const id = await rot.create(req.user.id, r.valor, atividades);
  res.status(201).json(comProgresso(await rot.get(req.user.id, id)));
});

const update = acao(async (req, res) => {
  const r = MinhaRotina.validarRotina(corpo(req), { parcial: true });
  if (r.erro) return res.status(400).json({ error: r.erro });
  if (!await minha(req, res)) return;
  await rot.update(req.user.id, Number(req.params.id), r.valor);
  await devolver(req, res);
});

const remove = acao(async (req, res) => {
  if (!await rot.remove(req.user.id, Number(req.params.id))) return res.status(404).json({ error: NAO_ENCONTRADA });
  res.status(204).end();
});

const restart = acao(async (req, res) => {
  if (!await minha(req, res)) return;
  await rot.restart(req.user.id, Number(req.params.id));
  await devolver(req, res);
});

const reorder = acao(async (req, res) => {
  const r = await minha(req, res); if (!r) return;
  const o = MinhaRotina.validarOrdem(corpo(req).ids, r.atividades.map((a) => a.id));
  if (o.erro) return res.status(400).json({ error: o.erro });
  await rot.reorder(req.user.id, r.id, o.valor);
  await devolver(req, res);
});

// ---------- atividades ----------
const atividadeDa = (r, req, res) => {
  const a = r.atividades.find((x) => x.id === v.parseId(req.params.atividadeId));
  if (!a) res.status(404).json({ error: 'Atividade não encontrada.' });
  return a;
};

const addStep = acao(async (req, res) => {
  const a = MinhaRotina.validarAtividade(corpo(req));
  if (a.erro) return res.status(400).json({ error: a.erro });
  const r = await minha(req, res); if (!r) return;
  if (r.atividades.length >= LIMITES.atividades) return res.status(409).json({ error: `Uma rotina pode ter até ${LIMITES.atividades} atividades.` });
  const { prox } = await rot.countSteps(req.user.id, r.id);
  await rot.addStep(req.user.id, r.id, a.valor, prox);
  await devolver(req, res, 201);
});

const updateStep = acao(async (req, res) => {
  const a = MinhaRotina.validarAtividade(corpo(req), { parcial: true });
  if (a.erro) return res.status(400).json({ error: a.erro });
  const r = await minha(req, res); if (!r) return;
  const atual = atividadeDa(r, req, res); if (!atual) return;
  await rot.updateStep(req.user.id, r.id, atual.id, a.valor);
  await devolver(req, res);
});

const setDone = acao(async (req, res) => {
  const b = corpo(req);
  if (typeof b.concluida !== 'boolean') return res.status(400).json({ error: 'Informe concluida: true ou false.' });
  const r = await minha(req, res); if (!r) return;
  const atual = atividadeDa(r, req, res); if (!atual) return;
  await rot.setDone(req.user.id, r.id, atual.id, b.concluida);
  await devolver(req, res);
});

const removeStep = acao(async (req, res) => {
  const r = await minha(req, res); if (!r) return;
  const atual = atividadeDa(r, req, res); if (!atual) return;
  await rot.removeStep(req.user.id, r.id, atual.id);
  await devolver(req, res);
});

module.exports = { status, list, get, create, update, remove, restart, reorder, addStep, updateStep, setDone, removeStep };
