require('dotenv').config({ path: require('path').join(__dirname, '.env') });   // sempre backend/.env, de qualquer pasta
const express = require('express');
const cors = require('cors');
const { geminiChat, aiStatus, toHttpError, sanitizeHistory } = require('./src/services/aiService'); // mesma IA (prompt, modelos e erros) da API principal

const app = express();
const PORT = Number(process.env.AI_PORT || 3344);
const GEMINI_API_KEY = String(process.env.GEMINI_API_KEY || '').trim();
const MAX_MESSAGE = 4000;
const MAX_HISTORY = 10;
const RATE_LIMIT = 30;
const WINDOW_MS = 60_000;
const buckets = new Map();

// Servidor SÓ para o modo demonstração local: aceita apenas páginas abertas em localhost/127.0.0.1.
app.use(cors({ origin: (origin, cb) => cb(null, !origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) }));
app.use(express.json({ limit: '1mb' }));

function allowedRequest(req) {
  const ip = String(req.socket.remoteAddress || 'local');   // X-Forwarded-For seria forjável (não há proxy aqui)
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now - b.started > WINDOW_MS) b = { started: now, count: 0 };
  b.count += 1; buckets.set(ip, b);
  return b.count <= RATE_LIMIT;
}

app.get('/api/ai/health', (_req, res) => {
  res.json({ ok: true, ...aiStatus(), limits: { maxMessage: MAX_MESSAGE, maxHistory: MAX_HISTORY } });
});

app.post('/api/ai/chat', async (req, res) => {
  if (!allowedRequest(req)) return res.status(429).json({ error: 'Muitas mensagens em pouco tempo. Aguarde um minuto e tente novamente.' });
  const message = String(req.body?.message || '').trim();
  if (!message) return res.status(400).json({ error: 'Mensagem vazia.' });
  if (message.length > MAX_MESSAGE) return res.status(413).json({ error: `A mensagem deve ter no máximo ${MAX_MESSAGE} caracteres.` });
  // Demonstração: não há banco, então o histórico vem do navegador do próprio usuário local (filtrado e limitado).
  const history = sanitizeHistory(req.body?.history, { trustAssistant: true, max: MAX_HISTORY });
  try {
    const text = await geminiChat([...history, { role: 'user', content: message }]);
    res.json({ response: text, ...aiStatus() });
  } catch (err) {
    const e = toHttpError(err);
    res.status(e.status).json({ error: e.publicMessage, aiError: e.aiCode });
  }
});

setInterval(() => { const now = Date.now(); for (const [ip, b] of buckets) if (now - b.started > WINDOW_MS * 2) buckets.delete(ip); }, WINDOW_MS * 2).unref();

app.listen(PORT, '127.0.0.1', () => {   // só na própria máquina: nunca exposto na rede
  console.log(`🤖 Conect IA disponível em http://localhost:${PORT}`);
  console.log(`   Provedor: Google Gemini`);
  console.log(`   Modelo: ${aiStatus().model}`);
  console.log(`   Chave configurada: ${GEMINI_API_KEY ? 'sim' : 'não'}`);
});
