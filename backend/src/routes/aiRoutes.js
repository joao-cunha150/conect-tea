// Rotas da IA (Gemini) dentro da mesma API — funcionam local e no Vercel.
const router = require('express').Router();
const { geminiChat, aiStatus } = require('../services/aiService');

const buckets = new Map();
function allowed(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'local').split(',')[0].trim();
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now - b.started > 60000) b = { started: now, count: 0 };
  b.count += 1; buckets.set(ip, b);
  return b.count <= 30;
}

router.get('/health', (_req, res) => res.json({ ok: true, ...aiStatus() }));

router.post('/chat', async (req, res) => {
  if (!allowed(req)) return res.status(429).json({ error: 'Muitas mensagens em pouco tempo. Aguarde um minuto e tente novamente.' });
  const message = String(req.body?.message || '').trim();
  if (!message) return res.status(400).json({ error: 'Mensagem vazia.' });
  if (message.length > 4000) return res.status(413).json({ error: 'A mensagem deve ter no máximo 4000 caracteres.' });
  if (!aiStatus().configured) return res.status(503).json({ error: 'IA ainda não configurada. Defina GEMINI_API_KEY.' });
  try {
    const history = Array.isArray(req.body?.history) ? req.body.history : [];
    const text = await geminiChat([...history, { role: 'user', content: message }]);
    res.json({ response: text, ...aiStatus() });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.publicMessage || 'Não foi possível falar com a IA agora.' });
  }
});

module.exports = router;
