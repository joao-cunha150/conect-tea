// Rotas da IA (Gemini) dentro da mesma API — funcionam local e no Vercel.
// /health é público (o chat só consulta o status). /chat exige login e é limitado por usuário:
// cada chamada consome a cota do Gemini, então não pode ficar aberta para qualquer visitante.
const router = require('express').Router();
const { geminiChat, aiStatus } = require('../services/aiService');
const { requireAuth } = require('../middlewares/auth');
const { limiters } = require('../middlewares/rateLimit');

router.get('/health', (_req, res) => res.json({ ok: true, ...aiStatus() }));

router.post('/chat', requireAuth, limiters.iaPorMinuto, limiters.iaPorDia, async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (typeof body.message !== 'string') return res.status(400).json({ error: 'Mensagem vazia.' });
  const message = body.message.trim();
  if (!message) return res.status(400).json({ error: 'Mensagem vazia.' });
  if (message.length > 4000) return res.status(413).json({ error: 'A mensagem deve ter no máximo 4000 caracteres.' });
  if (!aiStatus().configured) return res.status(503).json({ error: 'IA ainda não configurada. Defina GEMINI_API_KEY.' });
  try {
    const history = Array.isArray(body.history) ? body.history : [];
    const text = await geminiChat([...history, { role: 'user', content: message }]);
    res.json({ response: text, ...aiStatus() });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.publicMessage || 'Não foi possível falar com a IA agora.' });
  }
});

module.exports = router;
