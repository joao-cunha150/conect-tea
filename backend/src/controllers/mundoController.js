// Mundo TEA: desafios do cotidiano, histórias interativas e conquistas.
// O conteúdo e as regras ficam em frontend/js/mundo-tea-dados.js (o MESMO arquivo que o navegador usa).
// Os pontos são SEMPRE calculados aqui, a partir das escolhas enviadas: o navegador nunca diz quantos pontos ganhou.
const MundoTEA = require('../../../frontend/js/mundo-tea-dados.js');
const mundo = require('../models/mundoModel');
const v = require('../utils/validators');

const NOT_MIGRATED = 'O progresso do Mundo TEA ainda não foi habilitado no banco (falta rodar a migração 012-mundo-tea.sql).';
const ID_RE = /^[a-z0-9-]{2,60}$/;

async function getProgress(req, res, next) {
  try {
    const { available, rows } = await mundo.list(req.user.id);
    res.json(MundoTEA.progresso(rows, available));
  } catch (err) { next(err); }
}

// Grava uma conclusão já validada e devolve o resultado, as medalhas novas e o progresso atualizado.
async function registrar(req, res, resultado) {
  const uid = req.user.id;
  const antes = await mundo.list(uid);
  if (!antes.available) return res.status(503).json({ error: NOT_MIGRATED });
  if (antes.rows.length >= mundo.MAX_REGISTROS) return res.status(429).json({ error: 'Você chegou ao limite de registros do Mundo TEA nesta conta.' });
  const id = await mundo.add(uid, resultado);
  if (!id) return res.status(503).json({ error: NOT_MIGRATED });
  const depois = await mundo.list(uid);
  res.status(201).json(MundoTEA.respostaConclusao(antes.rows, resultado, depois.rows));
}

async function completeChallenge(req, res, next) {
  try {
    if (!ID_RE.test(req.params.id)) return res.status(400).json({ error: 'Desafio inválido.' });
    const b = v.isPlainObject(req.body) ? req.body : {};
    const r = MundoTEA.pontuarDesafio(req.params.id, b.respostas);
    if (r.erro) return res.status(r.status).json({ error: r.erro });
    await registrar(req, res, r);
  } catch (err) { next(err); }
}

async function completeStory(req, res, next) {
  try {
    if (!ID_RE.test(req.params.id)) return res.status(400).json({ error: 'História inválida.' });
    const b = v.isPlainObject(req.body) ? req.body : {};
    const r = MundoTEA.percorrerHistoria(req.params.id, b.caminho);
    if (r.erro) return res.status(r.status).json({ error: r.erro });
    await registrar(req, res, r);
  } catch (err) { next(err); }
}

module.exports = { getProgress, completeChallenge, completeStory };
