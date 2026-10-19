const { pool } = require('../config/db');

async function get(userId) {
  const [rows] = await pool.execute('SELECT * FROM user_settings WHERE user_id = :userId', { userId });
  return rows[0] || null;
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
  };
  await pool.execute(
    `UPDATE user_settings SET theme=:theme, font_scale=:fontScale, reduce_motion=:reduceMotion, email_notifications=:emailNotifications,
      push_notifications=:pushNotifications, message_sounds=:messageSounds, vibration=:vibration,
      new_resources_alert=:newResourcesAlert, daily_tips=:dailyTips WHERE user_id=:userId`,
    {
      theme: merged.theme, fontScale: merged.fontScale, reduceMotion: merged.reduceMotion ? 1 : 0,
      emailNotifications: merged.emailNotifications ? 1 : 0, pushNotifications: merged.pushNotifications ? 1 : 0,
      messageSounds: merged.messageSounds ? 1 : 0, vibration: merged.vibration ? 1 : 0,
      newResourcesAlert: merged.newResourcesAlert ? 1 : 0, dailyTips: merged.dailyTips ? 1 : 0, userId,
    }
  );
}

module.exports = { get, update };
