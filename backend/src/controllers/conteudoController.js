// Progresso nos conteúdos (Central de Conhecimento, Situações do Cotidiano, Famílias e Educadores): favoritos,
// "continuar de onde parou" e histórico. Os ids válidos vêm dos MESMOS arquivos de conteúdo que o navegador usa.
const Conhecimento = require('../../../frontend/js/conhecimento-dados.js');
const Situacoes = require('../../../frontend/js/situacoes-dados.js');
const Apoio = require('../../../frontend/js/apoio-dados.js');
const m = require('../models/conteudoModel');
const v = require('../utils/validators');

const NOT_MIGRATED = 'Favoritos e progresso dos conteúdos ainda não foram habilitados no banco (falta rodar a migração 014).';
// tipo na URL → { ids válidos }
const TIPOS = {
  conhecimento: new Set(Conhecimento.TEMAS.map((t) => t.id)),
  situacao: new Set(Situacoes.SITUACOES.map((s) => s.id)),
  apoio: Apoio.IDS,
};
const acao = (fn) => async (req, res, next) => {
  try { await fn(req, res); } catch (e) { if (e instanceof m.NaoMigrado) return res.status(503).json({ error: NOT_MIGRATED }); next(e); }
};
// Confere tipo e id; responde 404 se o conteúdo não existe.
function alvo(req, res) {
  const { tipo, ref } = req.params;
  if (!TIPOS[tipo] || !TIPOS[tipo].has(ref)) { res.status(404).json({ error: 'Conteúdo não encontrado.' }); return null; }
  return { tipo, ref };
}

const status = async (req, res, next) => {
  try { await m.list(req.user.id); res.json({ available: true }); }
  catch (e) { if (e instanceof m.NaoMigrado) return res.json({ available: false }); next(e); }
};
// Tudo da pessoa (no máximo um registro por conteúdo existente) — ids de conteúdos removidos são ignorados.
const list = acao(async (req, res) => {
  const itens = (await m.list(req.user.id)).filter((i) => TIPOS[i.tipo] && TIPOS[i.tipo].has(i.ref));
  res.json({ available: true, itens });
});
const visit = acao(async (req, res) => {
  const a = alvo(req, res); if (!a) return;
  res.json(await m.visit(req.user.id, a.tipo, a.ref));
});
const mark = acao(async (req, res) => {
  const a = alvo(req, res); if (!a) return;
  const b = v.isPlainObject(req.body) ? req.body : {};
  const dados = {};
  for (const k of ['favorito', 'concluido']) {
    if (b[k] === undefined) continue;
    if (typeof b[k] !== 'boolean') return res.status(400).json({ error: `Informe ${k}: true ou false.` });
    dados[k] = b[k];
  }
  if (!Object.keys(dados).length) return res.status(400).json({ error: 'Informe favorito e/ou concluido.' });
  res.json(await m.mark(req.user.id, a.tipo, a.ref, dados));
});
const clearHistory = acao(async (req, res) => { await m.clearHistory(req.user.id); res.status(204).end(); });

module.exports = { status, list, visit, mark, clearHistory, TIPOS };
