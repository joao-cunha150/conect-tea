const { pool } = require('../config/db');

async function get(userId) {
  const [rows] = await pool.execute('SELECT * FROM user_settings WHERE user_id = :userId', { userId });
  return rows[0] || null;
}

// As colunas internal_notifications/high_contrast vêm da migração database/migracoes/001-notificacoes.js.
// Detectamos se existem para o código funcionar ANTES e DEPOIS da migração (sem erro 500 no meio do caminho).
let notificationColumns = { exists: false, checkedAt: 0 };
async function hasNotificationColumns() {
  if (notificationColumns.exists) return true;
  if (Date.now() - notificationColumns.checkedAt < 60000) return false; // não consulta a cada requisição
  try {
    const [rows] = await pool.query("SHOW COLUMNS FROM user_settings LIKE 'internal_notifications'");
    notificationColumns = { exists: rows.length > 0, checkedAt: Date.now() };
  } catch (err) { notificationColumns = { exists: false, checkedAt: Date.now() }; }
  return notificationColumns.exists;
}

async function update(userId, data) {
  const current = (await get(userId)) || {};
  const merged = {
    theme: data.theme ?? current.theme ?? 'system',
    fontScale: data.fontScale ?? current.font_scale ?? 'normal',
    reduceMotion: data.reduceMotion ?? !!current.reduce_motion,
    emailNotifications: data.emailNotifications ?? !!current.email_notifications,
    pushNotifications: data.pushNotifications ?? !!current.push_notifications,
    messageSounds: data.messageSounds ?? !!current.message_sounds,
    vibration: data.vibration ?? !!current.vibration,
    newResourcesAlert: data.newResourcesAlert ?? !!current.new_resources_alert,
    dailyTips: data.dailyTips ?? !!current.daily_tips,
    internalNotifications: data.internalNotifications ?? (current.internal_notifications === undefined ? true : !!current.internal_notifications),
    highContrast: data.highContrast ?? !!current.high_contrast,
  };
  const withExtra = await hasNotificationColumns();
  const params = {
    theme: merged.theme, fontScale: merged.fontScale, reduceMotion: merged.reduceMotion ? 1 : 0,
    emailNotifications: merged.emailNotifications ? 1 : 0, pushNotifications: merged.pushNotifications ? 1 : 0,
    messageSounds: merged.messageSounds ? 1 : 0, vibration: merged.vibration ? 1 : 0,
    newResourcesAlert: merged.newResourcesAlert ? 1 : 0, dailyTips: merged.dailyTips ? 1 : 0, userId,
  };
  if (withExtra) { params.internalNotifications = merged.internalNotifications ? 1 : 0; params.highContrast = merged.highContrast ? 1 : 0; }
  await pool.execute(
    `UPDATE user_settings SET theme=:theme, font_scale=:fontScale, reduce_motion=:reduceMotion, email_notifications=:emailNotifications,
      push_notifications=:pushNotifications, message_sounds=:messageSounds, vibration=:vibration,
      new_resources_alert=:newResourcesAlert, daily_tips=:dailyTips${withExtra ? ', internal_notifications=:internalNotifications, high_contrast=:highContrast' : ''} WHERE user_id=:userId`,
    params
  );
}

module.exports = { get, update };
