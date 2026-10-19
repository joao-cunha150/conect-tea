// Ponto de entrada da API no Vercel (função serverless).
// Toda requisição /api/* é encaminhada para cá (veja vercel.json).
module.exports = require('../backend/app');
