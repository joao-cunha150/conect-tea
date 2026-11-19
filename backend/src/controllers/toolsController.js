const toolsModel = require('../models/toolsModel');
const v = require('../utils/validators');

async function listReminders(req, res, next) { try { res.json({ reminders: await toolsModel.listReminders(req.user.id) }); } catch (err) { next(err); } }
async function createReminder(req, res, next) {
  try {
    const { title, notes, dueAt } = req.body || {};
    if (!title) return res.status(400).json({ error: 'Título é obrigatório.' });
    // dueAt: vazio ou data/hora no formato do <input type="datetime-local"> / MySQL.
    const due = dueAt === undefined || dueAt === null || dueAt === '' ? { value: null }
      : (typeof dueAt === 'string' && dueAt.length <= 30 && /^[0-9]{4}-[0-9]{2}-[0-9]{2}([T ][0-9]{2}:[0-9]{2}(:[0-9]{2})?)?/.test(dueAt) && !Number.isNaN(Date.parse(dueAt.slice(0, 10)))
        ? { value: dueAt } : { error: 'Data do lembrete inválida.' });
    const input = v.collect({ title: v.text(title, 'O título', { max: 150, required: true }), notes: v.text(notes, 'As notas', { max: 500 }), dueAt: due });
    if (input.error) return res.status(400).json({ error: input.error });
    res.status(201).json({ id: await toolsModel.createReminder(req.user.id, input.value) });
  } catch (err) { next(err); }
}
async function toggleReminder(req, res, next) { try { await toolsModel.toggleReminder(req.params.id, req.user.id); res.json({ message: 'ok' }); } catch (err) { next(err); } }
async function deleteReminder(req, res, next) { try { await toolsModel.removeReminder(req.params.id, req.user.id); res.status(204).send(); } catch (err) { next(err); } }

async function listChecklist(req, res, next) { try { res.json({ items: await toolsModel.listChecklist(req.user.id) }); } catch (err) { next(err); } }
async function createChecklistItem(req, res, next) {
  try {
    const { label } = req.body || {};
    if (!label) return res.status(400).json({ error: 'Descrição é obrigatória.' });
    const checked = v.text(label, 'A descrição', { max: 200, required: true });
    if (checked.error) return res.status(400).json({ error: checked.error });
    res.status(201).json({ id: await toolsModel.createChecklistItem(req.user.id, checked.value) });
  } catch (err) { next(err); }
}
async function toggleChecklistItem(req, res, next) { try { await toolsModel.toggleChecklistItem(req.params.id, req.user.id); res.json({ message: 'ok' }); } catch (err) { next(err); } }
async function deleteChecklistItem(req, res, next) { try { await toolsModel.removeChecklistItem(req.params.id, req.user.id); res.status(204).send(); } catch (err) { next(err); } }

module.exports = { listReminders, createReminder, toggleReminder, deleteReminder, listChecklist, createChecklistItem, toggleChecklistItem, deleteChecklistItem };
