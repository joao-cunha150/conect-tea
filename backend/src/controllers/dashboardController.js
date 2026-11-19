const dashboardModel = require('../models/dashboardModel');

// GET /api/dashboard — resumo do próprio usuário logado (nunca de outro).
async function get(req, res, next) {
  try { res.json(await dashboardModel.build(req.user.id)); } catch (err) { next(err); }
}

module.exports = { get };
