const favoriteModel = require('../models/favoriteModel');

async function list(req, res, next) {
  try { res.json({ favorites: await favoriteModel.listByUser(req.user.id) }); } catch (err) { next(err); }
}

module.exports = { list };
