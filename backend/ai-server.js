require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { geminiChat, aiStatus, toHttpError } = require('./src/services/aiService'); // mesma IA (prompt, modelos e erros) da API principal

const app = express();
const PORT = Number(process.env.AI_PORT || 3344);
const GEMINI_API_KEY = String(process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const MAX_MESSAGE = 4000;
const MAX_HISTORY = 10;
const RATE_LIMIT = 30;
const WINDOW_MS = 60_000;
const buckets = new Map();

app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

function allowedRequest(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'local').split(',')[0].trim();
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now - b.started > WINDOW_MS) b = { started: now, count: 0 };
  b.count += 1; buckets.set(ip, b);
  return b.count <= RATE_LIMIT;
}

app.get('/api/ai/health', (_req, res) => {
  res.json({ ok: true, configured: Boolean(GEMINI_API_KEY), model: GEMINI_MODEL, provider: 'Google Gemini', limits: { maxMessage: MAX_MESSAGE, maxHistory: MAX_HISTORY } });
});

app.post('/api/ai/chat', async (req, res) => {
  if (!allowedRequest(req)) return res.status(429).json({ error: 'Muitas mensagens em pouco tempo. Aguarde um minuto e tente novamente.' });
  const message = String(req.body?.message || '').trim();
  if (!message) return res.status(400).json({ error: 'Mensagem vazia.' });
  if (message.length > MAX_MESSAGE) return res.status(413).json({ error: `A mensagem deve ter no máximo ${MAX_MESSAGE} caracteres.` });
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-MAX_HISTORY) : [];
  try {
    const text = await geminiChat([...history, { role: 'user', content: message }]);
    res.json({ response: text, ...aiStatus() });
  } catch (err) {
    const e = toHttpError(err);
    res.status(e.status).json({ error: e.publicMessage, aiError: e.aiCode });
  }
});

setInterval(() => { const now = Date.now(); for (const [ip, b] of buckets) if (now - b.started > WINDOW_MS * 2) buckets.delete(ip); }, WINDOW_MS * 2).unref();

app.listen(PORT, () => {
  console.log(`🤖 Conect IA disponível em http://localhost:${PORT}`);
  console.log(`   Provedor: Google Gemini`);
  console.log(`   Modelo: ${GEMINI_MODEL}`);
  console.log(`   Chave configurada: ${GEMINI_API_KEY ? 'sim' : 'não'}`);
});
