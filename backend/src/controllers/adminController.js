const userModel = require('../models/userModel');
const resourceModel = require('../models/resourceModel');
const { pool } = require('../config/db');

async function stats(req, res, next) {
  try {
    const [usersTotal, resourcesTotal, [convRows], [msgRows]] = await Promise.all([
      userModel.count(), resourceModel.countAll(),
      pool.execute('SELECT COUNT(*) as total FROM conversations'),
      pool.execute('SELECT COUNT(*) as total FROM messages'),
    ]);
    res.json({ users: usersTotal, resources: resourcesTotal, conversations: convRows[0].total, messages: msgRows[0].total });
  } catch (err) { next(err); }
}

async function listUsers(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    res.json({ users: await userModel.listAll({ limit, offset }) });
  } catch (err) { next(err); }
}

async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!['user', 'professional', 'admin'].includes(role)) return res.status(400).json({ error: 'Papel inválido.' });
    await userModel.updateRole(req.params.id, role);
    res.json({ message: 'Papel atualizado.' });
  } catch (err) { next(err); }
}

async function deleteUser(req, res, next) {
  try { await userModel.remove(req.params.id); res.status(204).send(); } catch (err) { next(err); }
}

module.exports = { stats, listUsers, updateUserRole, deleteUser };
