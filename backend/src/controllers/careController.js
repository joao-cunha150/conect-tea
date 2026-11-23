const careModel = require('../models/careModel');
const userModel = require('../models/userModel');
const mail = require('../services/mailService');
const v = require('../utils/validators');

const GOALS = ['comunicacao', 'rotina', 'sensorial', 'educacao', 'direitos', 'autonomia'];   // mesmos ids do "Meu plano" no site
const NOT_MIGRATED = 'Este recurso ainda não foi habilitado no banco (falta rodar a migração 005-plano-aviso-confianca.sql).';

// ---------- Meu plano ----------
async function getPlan(req, res, next) {
  try { const r = await careModel.getGoals(req.user.id); res.json({ goals: r.goals, persisted: r.available, available: GOALS }); } catch (err) { next(err); }
}
async function putPlan(req, res, next) {
  try {
    const goals = v.isPlainObject(req.body) ? req.body.goals : undefined;
    if (!Array.isArray(goals) || goals.length > GOALS.length) return res.status(400).json({ error: 'Informe a lista de temas do plano.' });
    if (!goals.every((g) => typeof g === 'string' && GOALS.includes(g))) return res.status(400).json({ error: 'Há um tema que não existe.' });
    const r = await careModel.setGoals(req.user.id, [...new Set(goals)]);
    if (!r.available) return res.status(503).json({ error: NOT_MIGRATED });
    res.json({ goals: [...new Set(goals)] });
  } catch (err) { next(err); }
}

// ---------- Modo crise: pessoa de confiança ----------
const publicContact = (c) => (c ? { contactName: c.contact_name, contactEmail: c.contact_email, senderName: c.sender_name, consentAt: c.consent_at } : null);

async function getContact(req, res, next) {
  try {
    const r = await careModel.getContact(req.user.id);
    res.json({ contact: publicContact(r.contact), emailConfigured: mail.crisisMailStatus().configured, available: r.available });
  } catch (err) { next(err); }
}
async function putContact(req, res, next) {
  try {
    const b = v.isPlainObject(req.body) ? req.body : {};
    if (b.consent !== true) return res.status(400).json({ error: 'Confirme que você tem autorização da pessoa para cadastrar o e-mail dela e enviar avisos.' });
    const input = v.collect({
      contactName: v.text(b.contactName, 'O nome da pessoa de confiança', { max: 80, required: true }),
      contactEmail: v.email(b.contactEmail),
      senderName: v.text(b.senderName, 'O seu nome no aviso', { max: 60, required: true }),
    });
    if (input.error) return res.status(400).json({ error: input.error });
    if (/[\r\n<>]/.test(input.value.contactName + input.value.senderName)) return res.status(400).json({ error: 'Os nomes não podem ter quebras de linha nem sinais < >.' });
    if (input.value.contactEmail.toLowerCase() === String(req.user.email || '').toLowerCase()) return res.status(400).json({ error: 'Use o e-mail de outra pessoa, não o seu.' });
    const r = await careModel.saveContact(req.user.id, input.value);
    if (!r.available) return res.status(503).json({ error: NOT_MIGRATED });
    const c = await careModel.getContact(req.user.id);
    res.json({ contact: publicContact(c.contact), emailConfigured: mail.crisisMailStatus().configured });
  } catch (err) { next(err); }
}
async function deleteContact(req, res, next) {
  try { await careModel.removeContact(req.user.id); res.status(204).send(); } catch (err) { next(err); }
}

// ---------- Modo crise: enviar o aviso (SÓ o backend envia; o frontend nunca vê chave nem provedor) ----------
const REASONS = {
  not_configured: [503, 'O envio de avisos por e-mail ainda não foi ativado neste servidor. Nenhum e-mail foi enviado. Avise o administrador.'],
  provider_credentials: [502, 'O serviço de e-mail recusou as credenciais do servidor. Nenhum e-mail foi enviado. Avise o administrador.'],
  provider_limit: [503, 'O serviço de e-mail está com limite de envios no momento. Nenhum e-mail foi enviado. Tente de novo em alguns minutos ou ligue para a pessoa.'],
  provider_error: [502, 'O serviço de e-mail não aceitou o envio. Nenhum e-mail foi enviado. Se for urgente, ligue para a pessoa.'],
  provider_no_confirmation: [502, 'O serviço de e-mail não confirmou o envio. Não sabemos se o aviso saiu. Se for urgente, ligue para a pessoa.'],
  timeout: [504, 'O serviço de e-mail demorou demais. Não sabemos se o aviso saiu. Se for urgente, ligue para a pessoa.'],
  network: [502, 'Não foi possível falar com o serviço de e-mail agora. Nenhum e-mail foi enviado. Se for urgente, ligue para a pessoa.'],
};

async function sendAlert(req, res, next) {
  try {
    if (!v.isPlainObject(req.body) || req.body.confirm !== true) return res.status(400).json({ error: 'Confirme o envio do aviso.' });
    const found = await careModel.getContact(req.user.id);
    if (!found.available) return res.status(503).json({ error: NOT_MIGRATED });
    const c = found.contact;
    if (!c || !c.consent_at) return res.status(409).json({ error: 'Cadastre uma pessoa de confiança antes de enviar o aviso.' });

    const use = await careModel.alertUsage(req.user.id, c.contact_email);
    if (use.last10min >= 1) return res.status(429).json({ error: 'Um aviso já foi enviado há pouco. Para evitar repetições, espere 10 minutos ou ligue para a pessoa.', retryAfterSeconds: 600 });
    if (use.userDay >= 5) return res.status(429).json({ error: 'Você chegou ao limite de 5 avisos por dia. Ligue para a pessoa ou procure outro apoio.', retryAfterSeconds: 3600 });
    if (use.recipientDay >= 3) return res.status(429).json({ error: 'Esta pessoa já recebeu 3 avisos hoje. Para não incomodar, tente ligar para ela.', retryAfterSeconds: 3600 });

    const r = await mail.sendCrisisAlert({ to: c.contact_email, contactName: c.contact_name, senderName: c.sender_name });
    await careModel.logAlert(req.user.id, c.contact_email, { status: r.accepted ? 'accepted' : 'failed', providerId: r.id, failure: r.reason }).catch(() => {});
    if (!r.accepted) {
      console.warn(`Aviso do Modo crise NÃO enviado [${r.reason}${r.status ? ' HTTP ' + r.status : ''}]${r.detail ? ': ' + r.detail : ''}`);
      const [status, message] = REASONS[r.reason] || REASONS.provider_error;
      return res.status(status).json({ error: message, sent: false, reason: r.reason });
    }
    res.json({ sent: true, accepted: true, message: `O serviço de e-mail aceitou o aviso para ${c.contact_name}. Isso confirma o envio, não que a pessoa já leu.`, providerId: r.id });
  } catch (err) { next(err); }
}

module.exports = { getPlan, putPlan, getContact, putContact, deleteContact, sendAlert };
