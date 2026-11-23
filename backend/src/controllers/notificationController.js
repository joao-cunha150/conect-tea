const notificationModel = require('../models/notificationModel');
const settingsModel = require('../models/settingsModel');
const v = require('../utils/validators');

// GET /api/notifications -> { read: [ids], persisted, prefs: { internalNotifications, highContrast } }
// prefs vem do banco (null se a migração ainda não foi feita).
async function list(req, res, next) {
  try {
    const [state, settings] = await Promise.all([notificationModel.listRead(req.user.id), settingsModel.get(req.user.id)]);
    const flag = (value) => (value === undefined || value === null ? null : !!value);
    res.json({
      read: state.ids,
      persisted: state.available,
      prefs: { internalNotifications: flag(settings && settings.internal_notifications), highContrast: flag(settings && settings.high_contrast), dailyTips: flag(settings && settings.daily_tips) },
    });
  } catch (err) { next(err); }
}

// POST /api/notifications/read  { ids: ["welcome", ...] }
async function markRead(req, res, next) {
  try {
    const ids = v.isPlainObject(req.body) ? req.body.ids : undefined;
    if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'Informe a lista de notificações (ids).' });
    if (ids.length > 50) return res.status(400).json({ error: 'No máximo 50 notificações por vez.' });
    if (!ids.every((id) => typeof id === 'string' && /^[a-z0-9_-]{1,50}$/i.test(id))) return res.status(400).json({ error: 'Identificador de notificação inválido.' });
    const result = await notificationModel.markRead(req.user.id, [...new Set(ids)]);
    if (!result.available) return res.status(503).json({ error: 'Notificações ainda não foram habilitadas no banco (rode a migração).' });
    res.json({ ok: true, marked: new Set(ids).size });
  } catch (err) { next(err); }
}

module.exports = { list, markRead };
