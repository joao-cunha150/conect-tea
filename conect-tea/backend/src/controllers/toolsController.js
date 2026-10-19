const toolsModel = require('../models/toolsModel');

async function listReminders(req, res, next) { try { res.json({ reminders: await toolsModel.listReminders(req.user.id) }); } catch (err) { next(err); } }
async function createReminder(req, res, next) {
  try {
    const { title, notes, dueAt } = req.body;
    if (!title) return res.status(400).json({ error: 'Título é obrigatório.' });
    res.status(201).json({ id: await toolsModel.createReminder(req.user.id, { title, notes, dueAt }) });
  } catch (err) { next(err); }
}
async function toggleReminder(req, res, next) { try { await toolsModel.toggleReminder(req.params.id, req.user.id); res.json({ message: 'ok' }); } catch (err) { next(err); } }
async function deleteReminder(req, res, next) { try { await toolsModel.removeReminder(req.params.id, req.user.id); res.status(204).send(); } catch (err) { next(err); } }

async function listChecklist(req, res, next) { try { res.json({ items: await toolsModel.listChecklist(req.user.id) }); } catch (err) { next(err); } }
async function createChecklistItem(req, res, next) {
  try {
    const { label } = req.body;
    if (!label) return res.status(400).json({ error: 'Descrição é obrigatória.' });
    res.status(201).json({ id: await toolsModel.createChecklistItem(req.user.id, label) });
  } catch (err) { next(err); }
}
async function toggleChecklistItem(req, res, next) { try { await toolsModel.toggleChecklistItem(req.params.id, req.user.id); res.json({ message: 'ok' }); } catch (err) { next(err); } }
async function deleteChecklistItem(req, res, next) { try { await toolsModel.removeChecklistItem(req.params.id, req.user.id); res.status(204).send(); } catch (err) { next(err); } }

module.exports = { listReminders, createReminder, toggleReminder, deleteReminder, listChecklist, createChecklistItem, toggleChecklistItem, deleteChecklistItem };
