const { pool } = require('../config/db');

async function listReminders(userId) {
  const [rows] = await pool.execute('SELECT * FROM reminders WHERE user_id = :userId ORDER BY (due_at IS NULL), due_at ASC, created_at DESC', { userId });
  return rows;
}
async function createReminder(userId, { title, notes, dueAt }) {
  const [result] = await pool.execute(
    'INSERT INTO reminders (user_id, title, notes, due_at) VALUES (:userId, :title, :notes, :dueAt)',
    { userId, title, notes: notes || null, dueAt: dueAt || null }
  );
  return result.insertId;
}
async function toggleReminder(id, userId) { await pool.execute('UPDATE reminders SET done = NOT done WHERE id = :id AND user_id = :userId', { id, userId }); }
async function removeReminder(id, userId) { await pool.execute('DELETE FROM reminders WHERE id = :id AND user_id = :userId', { id, userId }); }

async function listChecklist(userId) {
  const [rows] = await pool.execute('SELECT * FROM checklist_items WHERE user_id = :userId ORDER BY position ASC, created_at ASC', { userId });
  return rows;
}
async function createChecklistItem(userId, label) {
  const [result] = await pool.execute('INSERT INTO checklist_items (user_id, label) VALUES (:userId, :label)', { userId, label });
  return result.insertId;
}
async function toggleChecklistItem(id, userId) { await pool.execute('UPDATE checklist_items SET done = NOT done WHERE id = :id AND user_id = :userId', { id, userId }); }
async function removeChecklistItem(id, userId) { await pool.execute('DELETE FROM checklist_items WHERE id = :id AND user_id = :userId', { id, userId }); }

module.exports = { listReminders, createReminder, toggleReminder, removeReminder, listChecklist, createChecklistItem, toggleChecklistItem, removeChecklistItem };
