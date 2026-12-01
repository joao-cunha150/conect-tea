const aiRatingModel = require('../models/aiRatingModel');

// GET /api/admin/ai-ratings?dias=30 — resumo das avaliações 👍/👎 da Conect IA (só administração; rota protegida em adminRoutes).
async function summary(req, res, next) {
  try {
    const dias = req.query.dias === undefined ? 30 : Number(req.query.dias);
    if (!Number.isInteger(dias) || dias < 1 || dias > 365) return res.status(400).json({ error: 'Período inválido (1 a 365 dias).' });
    res.json(await aiRatingModel.summary({ days: dias }));
  } catch (err) { next(err); }
}

module.exports = { summary };
