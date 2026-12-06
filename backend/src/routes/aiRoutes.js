// Rotas da IA (Gemini) dentro da mesma API — funcionam local e no Vercel.
// /health é público (o chat só consulta o status). /chat exige login e é limitado por usuário:
// cada chamada consome a cota do Gemini, então não pode ficar aberta para qualquer visitante.
const router = require('express').Router();
const { geminiChat, aiStatus, toHttpError, sanitizeHistory } = require('../services/aiService');
const resourceModel = require('../models/resourceModel');
const { requireAuth } = require('../middlewares/auth');
const { limiters } = require('../middlewares/rateLimit');
const { idsCitados } = require('../services/citacoes');
const Conteudo = require('../services/conteudoContexto');

router.get('/health', (_req, res) => res.json({ ok: true, ...aiStatus() }));

router.post('/chat', requireAuth, limiters.iaPorMinuto, limiters.iaPorDia, async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (typeof body.message !== 'string') return res.status(400).json({ error: 'Mensagem vazia.' });
  const message = body.message.trim();
  if (!message) return res.status(400).json({ error: 'Mensagem vazia.' });
  if (message.length > 4000) return res.status(413).json({ error: 'A mensagem deve ter no máximo 4000 caracteres.' });
  try {
    // Esta rota não tem conversa salva: o histórico vem do navegador e só as mensagens do usuário são aceitas
    // (respostas "da IA" enviadas pelo cliente poderiam ser inventadas). O chat com conversas usa o histórico do banco.
    const history = sanitizeHistory(body.history, { trustAssistant: false });
    const resources = await resourceModel.suggestForText(message, 4).catch(() => []);
    const conteudos = Conteudo.sugerir(message);
    const text = await geminiChat([...history, { role: 'user', content: message }], { resources, conteudos });
    // materiais citados pelo título exato, prontos para virar links (suggestForText só devolve materiais publicados)
    const sources = idsCitados(text, resources).map((id) => resources.find((r) => Number(r.id) === id))
      .filter(Boolean).map((r) => ({ id: Number(r.id), title: r.title, type: r.type }));
    res.json({ response: text, sources, conteudos: Conteudo.citados(text, conteudos).map(Conteudo.paraLink).filter(Boolean), ...aiStatus() });
  } catch (err) {
    const e = toHttpError(err);
    res.status(e.status).json({ error: e.publicMessage, aiError: e.aiCode });
  }
});

module.exports = router;
