const me = require('../models/meModel');
const userModel = require('../models/userModel');
const v = require('../utils/validators');

const ROLES = ['autista', 'suspeita', 'familia', 'professor', 'saude', 'aprender'];
const INTERESTS = ['comunicacao', 'rotina', 'sensorial', 'educacao', 'autonomia', 'relacoes', 'direitos'];
const SPACING = ['normal', 'medium', 'large'];
const TOOLS = ['respiracao', 'estou', 'crise', 'foco', 'cronometro', 'agora', 'checklist', 'agenda', 'comunicacao', 'mapa', 'precisando', 'ambiente', 'kit', 'mudanca', 'simulador', 'rotina', 'comunicador', 'conhecimento', 'situacoes', 'apoio'];
const FB_KINDS = ['tool', 'library', 'general', 'problem', 'suggestion'];
const NOT_MIGRATED = 'Este recurso ainda não foi habilitado no banco (falta rodar a migração 006-perfil-evolucao-opiniao.sql).';
const iso = (d) => (d ? new Date(d).toISOString() : null);

// ---------- perfil / primeiros passos ----------
async function getProfile(req, res, next) {
  try {
    const r = await me.getProfile(req.user.id);
    if (!r.available) return res.json({ status: 'none', role: null, interests: [], persisted: false });
    if (!r.row) return res.json({ status: 'none', role: null, interests: [], persisted: true });   // conta anterior à migração: não força os primeiros passos
    res.json({ status: r.row.onboarding, role: r.row.role_choice, interests: r.row.interests ? r.row.interests.split(',').filter(Boolean) : [], persisted: true });
  } catch (err) { next(err); }
}
async function putProfile(req, res, next) {
  try {
    const b = v.isPlainObject(req.body) ? req.body : {};
    const skip = b.skip === true;
    const role = b.role === undefined || b.role === null || b.role === '' ? null : b.role;
    const interests = Array.isArray(b.interests) ? [...new Set(b.interests)] : [];
    if (role !== null && !ROLES.includes(role)) return res.status(400).json({ error: 'Opção de uso inválida.' });
    if (!interests.every((i) => INTERESTS.includes(i))) return res.status(400).json({ error: 'Há um interesse que não existe.' });
    // pular não grava respostas; salvar (mesmo parcial) grava só o que a pessoa escolheu
    const saved = await me.saveProfile(req.user.id, skip ? { onboarding: 'skipped', role: null, interests: [] } : { onboarding: 'done', role, interests });
    if (!saved) return res.status(503).json({ error: NOT_MIGRATED });
    res.json({ status: skip ? 'skipped' : 'done', role: skip ? null : role, interests: skip ? [] : interests });
  } catch (err) { next(err); }
}

// ---------- leitura e conforto ----------
async function getAccess(req, res, next) {
  try {
    const r = await me.getAccess(req.user.id);
    const row = r.row;
    res.json({ lineSpacing: row ? row.line_spacing : null, letterSpacing: row ? row.letter_spacing : null, simpleReading: row ? !!row.simple_reading : null, persisted: r.available });
  } catch (err) { next(err); }
}
async function putAccess(req, res, next) {
  try {
    const b = v.isPlainObject(req.body) ? req.body : {};
    const cur = (await me.getAccess(req.user.id)).row || {};
    const next_ = {
      lineSpacing: b.lineSpacing ?? cur.line_spacing ?? 'normal',
      letterSpacing: b.letterSpacing ?? cur.letter_spacing ?? 'normal',
      simpleReading: b.simpleReading ?? !!cur.simple_reading,
    };
    if (!SPACING.includes(next_.lineSpacing) || !SPACING.includes(next_.letterSpacing) || typeof next_.simpleReading !== 'boolean') return res.status(400).json({ error: 'Valor de preferência inválido.' });
    if (!(await me.saveAccess(req.user.id, next_))) return res.status(503).json({ error: NOT_MIGRATED });
    res.json(next_);
  } catch (err) { next(err); }
}

// ---------- atividades reais ----------
async function logActivity(req, res, next) {
  try {
    const b = v.isPlainObject(req.body) ? req.body : {};
    const uid = req.user.id;
    if (b.kind === 'tool') {
      if (!TOOLS.includes(b.ref)) return res.status(400).json({ error: 'Ferramenta desconhecida.' });
      if ((await me.recentActivity(uid, 'tool', b.ref, 30)) > 0) return res.json({ ok: true, recorded: false });   // não conta a mesma ferramenta várias vezes em 30 min
      await me.addActivity(uid, 'tool', b.ref); return res.json({ ok: true, recorded: true });
    }
    if (b.kind === 'goals') { await me.addActivity(uid, 'goals', 'saved'); return res.json({ ok: true, recorded: true }); }
    if (b.kind === 'task') {
      if (typeof b.ref !== 'string' || !/^[a-z0-9:_-]{3,60}$/i.test(b.ref)) return res.status(400).json({ error: 'Etapa inválida.' });
      if (b.done === false) { await me.removeLastActivity(uid, 'task', b.ref); return res.json({ ok: true, recorded: false }); }
      if (await me.hasActivity(uid, 'task', b.ref)) return res.json({ ok: true, recorded: false });
      await me.addActivity(uid, 'task', b.ref); return res.json({ ok: true, recorded: true });
    }
    res.status(400).json({ error: 'Tipo de atividade inválido.' });
  } catch (err) { next(err); }
}

// ---------- Minha evolução ----------
async function getEvolution(req, res, next) {
  try {
    const e = await me.evolution(req.user.id);
    const auto = [];
    const add = (key, title, when) => { if (when) auto.push({ key, title, when: iso(when), hidden: e.hidden.includes(key) }); };
    if (e.tools.length) add('first-tool', 'Conheci uma ferramenta nova', e.tools.map((t) => t.first_at).sort()[0]);
    if (e.tools.length >= 3) add('three-tools', 'Experimentei 3 ferramentas diferentes', e.tools.map((t) => new Date(t.first_at).getTime()).sort()[2]);
    if (e.seen.n > 0) add('first-resource', 'Explorei um material da Biblioteca', e.seen.first_at);
    if (e.favs.n > 0) add('first-favorite', 'Guardei um material nos favoritos', e.favs.first_at);
    if (e.goals.length > 0) add('goals', 'Organizei meus objetivos', e.goalsSaved.first_at || new Date());
    if (e.tasks.length > 0) add('first-task', 'Completei uma atividade do meu plano', e.tasks.map((t) => new Date(t.done_at).getTime()).sort()[0]);
    res.json({
      tools: e.tools.map((t) => ({ id: t.ref, times: Number(t.n), first: iso(t.first_at), last: iso(t.last_at) })),
      resources: { distinct: Number(e.seen.n || 0), recent: e.seenRecent.map((r) => ({ id: r.id, title: r.title, type: r.type, at: iso(r.viewed_at) })) },
      favorites: { total: Number(e.favs.n || 0), recent: e.favRecent.map((r) => ({ id: r.id, title: r.title, type: r.type, at: iso(r.created_at) })) },
      plan: { goals: e.goals, tasksDone: e.tasks.map((t) => ({ id: t.ref, at: iso(t.done_at) })) },
      own: e.own.map((m) => ({ id: m.id, text: m.text, at: iso(m.created_at) })),
      auto,
      hiddenCount: auto.filter((a) => a.hidden).length,
    });
  } catch (err) { next(err); }
}
async function addMilestone(req, res, next) {
  try {
    const checked = v.text(v.isPlainObject(req.body) ? req.body.text : undefined, 'A conquista', { max: 140, required: true });
    if (checked.error) return res.status(400).json({ error: checked.error });
    if ((await me.countOwn(req.user.id)) >= 100) return res.status(400).json({ error: 'Você chegou ao limite de 100 conquistas escritas. Apague alguma para adicionar outra.' });
    const id = await me.addOwn(req.user.id, checked.value);
    if (!id) return res.status(503).json({ error: NOT_MIGRATED });
    res.status(201).json({ id, text: checked.value });
  } catch (err) { next(err); }
}
async function removeMilestone(req, res, next) {
  try { const n = await me.removeOwn(req.user.id, Number(req.params.id)); if (!n) return res.status(404).json({ error: 'Conquista não encontrada.' }); res.status(204).send(); } catch (err) { next(err); }
}
const AUTO_KEYS = ['first-tool', 'three-tools', 'first-resource', 'first-favorite', 'goals', 'first-task'];
async function hideAuto(req, res, next) {
  try { const key = v.isPlainObject(req.body) ? req.body.key : null; if (!AUTO_KEYS.includes(key)) return res.status(400).json({ error: 'Conquista desconhecida.' }); await me.hideAuto(req.user.id, key); res.json({ ok: true }); } catch (err) { next(err); }
}
async function showAuto(req, res, next) {
  try { if (!AUTO_KEYS.includes(req.params.key)) return res.status(400).json({ error: 'Conquista desconhecida.' }); await me.showAuto(req.user.id, req.params.key); res.json({ ok: true }); } catch (err) { next(err); }
}

// ---------- opiniões ----------
async function sendFeedback(req, res, next) {
  try {
    const b = v.isPlainObject(req.body) ? req.body : {};
    if (!FB_KINDS.includes(b.kind)) return res.status(400).json({ error: 'Escolha o tipo de opinião.' });
    const rating = b.rating === undefined || b.rating === null || b.rating === '' ? null : Number(b.rating);
    if (rating !== null && !(Number.isInteger(rating) && rating >= 1 && rating <= 5)) return res.status(400).json({ error: 'A nota vai de 1 a 5.' });
    const comment = v.text(b.comment, 'O comentário', { max: 1000 });
    if (comment.error) return res.status(400).json({ error: comment.error });
    const target = b.target ? String(b.target).slice(0, 60) : null;
    if (target && !/^[a-z0-9:_ .\/-]{1,60}$/i.test(target)) return res.status(400).json({ error: 'Recurso inválido.' });
    const page = b.page ? String(b.page).slice(0, 120) : null;
    if (page && !/^[a-z0-9_.\/?=&%-]{1,120}$/i.test(page)) return res.status(400).json({ error: 'Página inválida.' });
    if (rating === null && !comment.value) return res.status(400).json({ error: 'Dê uma nota ou escreva um comentário.' });
    if (['problem', 'suggestion'].includes(b.kind) && !comment.value) return res.status(400).json({ error: 'Conte um pouco do que aconteceu ou da sua ideia.' });
    const c = await me.feedbackCounts(req.user.id);
    if (c.tenMin >= 5) return res.status(429).json({ error: 'Você enviou várias opiniões agora há pouco. Obrigado! Espere alguns minutos para enviar outra.', retryAfterSeconds: 600 });
    if (c.day >= 20) return res.status(429).json({ error: 'Você chegou ao limite de opiniões de hoje. Volte amanhã.', retryAfterSeconds: 3600 });
    const id = await me.addFeedback(req.user.id, { kind: b.kind, target, page, rating, comment: comment.value || null });
    if (!id) return res.status(503).json({ error: NOT_MIGRATED });
    res.status(201).json({ ok: true, id, message: 'Opinião registrada. Obrigado por ajudar a melhorar o Conect TEA.' });   // só diz isso depois de gravar
  } catch (err) { next(err); }
}
async function myFeedback(req, res, next) {
  try { const rows = await me.feedbackMine(req.user.id); res.json({ feedback: rows.map((r) => ({ id: r.id, kind: r.kind, target: r.target, page: r.page, rating: r.rating, comment: r.comment, status: r.status, at: iso(r.created_at) })) }); } catch (err) { next(err); }
}
// administração (rotas protegidas por requireRole('admin') em adminRoutes.js)
async function adminFeedback(req, res, next) {
  try {
    const status = ['new', 'read', 'done'].includes(req.query.status) ? req.query.status : null;
    const kind = FB_KINDS.includes(req.query.kind) ? req.query.kind : null;
    const rows = await me.feedbackAll({ status, kind, limit: 200 });
    if (rows === null) return res.status(503).json({ error: NOT_MIGRATED });
    res.json({ summary: await me.feedbackSummary(), feedback: rows.map((r) => ({ id: r.id, kind: r.kind, target: r.target, page: r.page, rating: r.rating, comment: r.comment, status: r.status, at: iso(r.created_at), user: r.user_name })) });
  } catch (err) { next(err); }
}
async function adminFeedbackStatus(req, res, next) {
  try {
    const status = v.isPlainObject(req.body) ? req.body.status : null;
    if (!['new', 'read', 'done'].includes(status)) return res.status(400).json({ error: 'Status inválido.' });
    const n = await me.feedbackSetStatus(Number(req.params.id), status);
    if (!n) return res.status(404).json({ error: 'Opinião não encontrada.' });
    res.json({ ok: true });
  } catch (err) { next(err); }
}

module.exports = { getProfile, putProfile, getAccess, putAccess, logActivity, getEvolution, addMilestone, removeMilestone, hideAuto, showAuto, sendFeedback, myFeedback, adminFeedback, adminFeedbackStatus, ROLES, INTERESTS };
