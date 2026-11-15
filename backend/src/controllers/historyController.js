const historyModel = require('../models/historyModel');

async function list(req, res, next) {
  try { res.json({ history: await historyModel.listByUser(req.user.id) }); } catch (err) { next(err); }
}
async function clear(req, res, next) {
  try { await historyModel.clear(req.user.id); res.status(204).send(); } catch (err) { next(err); }
}

module.exports = { list, clear };
