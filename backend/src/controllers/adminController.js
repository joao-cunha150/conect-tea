const userModel = require('../models/userModel');
const resourceModel = require('../models/resourceModel');
const { pool } = require('../config/db');
const v = require('../utils/validators');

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
    const paging = v.parsePaging(req.query, { defaultLimit: 20, maxLimit: 100 });
    if (paging.error) return res.status(400).json({ error: paging.error });
    // Filtros: ?search= (nome ou e-mail) e ?role= (user, professional, admin). A resposta traz o total para a paginação.
    const search = v.queryText(req.query.search, { max: 100 });
    if (search.error) return res.status(400).json({ error: search.error });
    const role = req.query.role === undefined || req.query.role === '' ? null : req.query.role;
    if (role !== null && !['user', 'professional', 'admin'].includes(role)) return res.status(400).json({ error: 'Papel inválido.' });
    const filtros = { search: search.value, role };
    const [users, total] = await Promise.all([
      userModel.listAll({ limit: paging.limit, offset: paging.offset, ...filtros }),
      userModel.countFiltered(filtros),
    ]);
    res.json({ users, total, page: paging.page, limit: paging.limit, pages: Math.max(1, Math.ceil(total / paging.limit)) });
  } catch (err) { next(err); }
}

async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!['user', 'professional', 'admin'].includes(role)) return res.status(400).json({ error: 'Papel inválido.' });
    const target = await userModel.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'Usuário não encontrado.' });
    if (target.id === req.user.id) return res.status(400).json({ error: 'Você não pode alterar o seu próprio papel.' });
    if (target.role === 'admin' && role !== 'admin' && (await userModel.countByRole('admin')) <= 1) {
      return res.status(400).json({ error: 'Não é possível rebaixar o último administrador.' });
    }
    await userModel.updateRole(target.id, role);
    res.json({ message: 'Papel atualizado.' });
  } catch (err) { next(err); }
}

async function deleteUser(req, res, next) {
  try {
    const target = await userModel.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'Usuário não encontrado.' });
    if (target.id === req.user.id) return res.status(400).json({ error: 'Você não pode excluir a sua própria conta por aqui.' });
    if (target.role === 'admin' && (await userModel.countByRole('admin')) <= 1) {
      return res.status(400).json({ error: 'Não é possível excluir o último administrador.' });
    }
    await userModel.remove(target.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { stats, listUsers, updateUserRole, deleteUser };
