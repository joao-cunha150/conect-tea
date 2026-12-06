const conversationModel = require('../models/conversationModel');
const messageModel = require('../models/messageModel');
const resourceModel = require('../models/resourceModel');
const { geminiChat, toHttpError } = require('../services/aiService');
const v = require('../utils/validators');
const { idsCitados, anexarMateriais } = require('../services/citacoes');
const aiRatingModel = require('../models/aiRatingModel');
const Conteudo = require('../services/conteudoContexto');

// Junta a avaliação (👍/👎) desta pessoa a cada resposta da IA. ratingsAvailable = false antes da migração 011
// (o chat então não mostra os botões). Falha ao ler as avaliações nunca impede de mostrar a conversa.
async function comAvaliacoes(userId, mensagens) {
  let mapa = null;
  try { mapa = await aiRatingModel.forMessages(userId, mensagens.filter((m) => m.role === 'assistant').map((m) => m.id)); }
  catch (e) { console.error('[avaliacoes] não foi possível ler:', e.code || e.message); }
  return {
    ratingsAvailable: mapa !== null,
    messages: mensagens.map((m) => (m.role === 'assistant' ? { ...m, rating: (mapa && mapa[Number(m.id)]) || null } : m)),
  };
}

async function listConversations(req, res, next) {
  try { res.json({ conversations: await conversationModel.listByUser(req.user.id) }); } catch (err) { next(err); }
}

async function createConversation(req, res, next) {
  try {
    const body = v.isPlainObject(req.body) ? req.body : {};
    const input = v.collect({
      title: v.text(body.title, 'O título', { max: 150 }),
      categoryId: body.categoryId === undefined || body.categoryId === null || body.categoryId === '' ? { value: null } : v.integer(body.categoryId, 'Categoria'),
    });
    if (input.error) return res.status(400).json({ error: input.error });
    const id = await conversationModel.create(req.user.id, { title: input.value.title || undefined, categoryId: input.value.categoryId });
    res.status(201).json({ conversation: await conversationModel.findById(id, req.user.id) });
  } catch (err) { next(err); }
}

async function getMessages(req, res, next) {
  try {
    const conversation = await conversationModel.findById(req.params.id, req.user.id);
    if (!conversation) return res.status(404).json({ error: 'Conversa não encontrada.' });
    res.json({ conversation, ...(await comAvaliacoes(req.user.id, await anexarMateriais(await messageModel.listByConversation(req.params.id)))) });
  } catch (err) { next(err); }
}

async function renameConversation(req, res, next) {
  try {
    const { title } = req.body || {};
    if (!title) return res.status(400).json({ error: 'Título é obrigatório.' });
    const checked = v.text(title, 'O título', { max: 150, required: true });
    if (checked.error) return res.status(400).json({ error: checked.error });
    await conversationModel.rename(req.params.id, req.user.id, checked.value);
    res.json({ message: 'Conversa renomeada.' });
  } catch (err) { next(err); }
}

async function deleteConversation(req, res, next) {
  try { await conversationModel.remove(req.params.id, req.user.id); res.status(204).send(); } catch (err) { next(err); }
}

async function sendMessage(req, res, next) {
  try {
    const { content } = req.body || {};
    if (typeof content !== 'string' || !content.trim()) return res.status(400).json({ error: 'Mensagem não pode ser vazia.' });
    if (content.length > 4000) return res.status(413).json({ error: 'A mensagem deve ter no máximo 4000 caracteres.' });
    const conversation = await conversationModel.findById(req.params.id, req.user.id);
    if (!conversation) return res.status(404).json({ error: 'Conversa não encontrada.' });

    const userMsgId = await messageModel.add(conversation.id, 'user', content.trim());
    const history = await messageModel.listByConversation(conversation.id);
    let aiReply, resources = [];
    // temas e situações do próprio Conect TEA que combinam com a pergunta (base para a resposta; só estes podem virar link)
    const conteudos = Conteudo.sugerir(content);
    try {
      // materiais REAIS da Biblioteca que combinam com a pergunta (a IA só pode citar estes)
      resources = await resourceModel.suggestForText(content, 4).catch(() => []);
      aiReply = await geminiChat(history.map((m) => ({ role: m.role, content: m.content })), { resources, conteudos });
    } catch (aiErr) {
      // Falha honesta: nada de resposta pronta. Remove a pergunta recém-salva para o usuário poder reenviar sem duplicar.
      await messageModel.remove(userMsgId, conversation.id).catch(() => {});
      throw toHttpError(aiErr);
    }
    // só o que foi entregue à IA E citado pelo título na resposta vira link
    const citados = [...idsCitados(aiReply, resources), ...Conteudo.citados(aiReply, conteudos)];
    const respostaId = await messageModel.add(conversation.id, 'assistant', aiReply, citados);
    await conversationModel.touch(conversation.id);

    if (history.length === 1) {
      const autoTitle = content.trim().slice(0, 40) + (content.trim().length > 40 ? '…' : '');
      await conversationModel.rename(conversation.id, req.user.id, autoTitle);
    }
    // { [respostaId]: citados } garante os links da resposta nova mesmo antes da migração 009 (sem a coluna sources)
    res.json(await comAvaliacoes(req.user.id, await anexarMateriais(await messageModel.listByConversation(conversation.id), { [respostaId]: citados })));
  } catch (err) { next(err); }
}

// POST /chat/conversations/:id/messages/:messageId/regenerate
async function regenerateMessage(req, res, next) {
  try {
    const conversation = await conversationModel.findById(req.params.id, req.user.id);
    if (!conversation) return res.status(404).json({ error: 'Conversa não encontrada.' });
    const all = await messageModel.listByConversation(conversation.id);
    const index = all.findIndex((m) => Number(m.id) === Number(req.params.messageId));
    if (index < 0 || all[index].role !== 'assistant') return res.status(404).json({ error: 'Resposta não encontrada.' });
    const before = all.slice(0, index).filter((m) => m.role === 'user' || m.role === 'assistant');
    const lastUser = [...before].reverse().find((m) => m.role === 'user');
    if (!lastUser) return res.status(400).json({ error: 'Não há pergunta para responder de novo.' });
    let reply, resources = [];
    const conteudos = Conteudo.sugerir(lastUser.content);
    try {
      resources = await resourceModel.suggestForText(lastUser.content, 4).catch(() => []);
      reply = await geminiChat(before.map((m) => ({ role: m.role, content: m.content })), { resources, conteudos });
    } catch (aiErr) { throw toHttpError(aiErr); }   // falhou: a resposta anterior continua salva, intacta
    const citados = [...idsCitados(reply, resources), ...Conteudo.citados(reply, conteudos)];
    await messageModel.updateContent(all[index].id, conversation.id, reply, citados);
    await aiRatingModel.clearForMessage(all[index].id);   // a nota antiga era sobre o texto que acabou de ser trocado
    await conversationModel.touch(conversation.id);
    res.json(await comAvaliacoes(req.user.id, await anexarMateriais(await messageModel.listByConversation(conversation.id), { [all[index].id]: citados })));
  } catch (err) { next(err); }
}

// PUT /chat/conversations/:id/messages/:messageId/rating  { rating: 'up' | 'down' | null, reason? }
// Só a dona da conversa avalia, e só respostas da IA. Não recebe nem grava texto: o motivo é de uma lista fechada.
async function rateMessage(req, res, next) {
  try {
    const body = v.isPlainObject(req.body) ? req.body : {};
    const valor = { up: 1, down: -1 }[body.rating];
    if (valor === undefined && body.rating !== null) return res.status(400).json({ error: 'Avaliação inválida: use "up", "down" ou null.' });
    let reason = null;
    if (body.reason !== undefined && body.reason !== null && body.reason !== '') {
      if (valor !== -1) return res.status(400).json({ error: 'O motivo só vale para "não ajudou".' });
      if (!aiRatingModel.REASONS.includes(body.reason)) return res.status(400).json({ error: 'Motivo inválido.' });
      reason = body.reason;
    }
    const conversation = await conversationModel.findById(req.params.id, req.user.id);
    if (!conversation) return res.status(404).json({ error: 'Conversa não encontrada.' });
    const msg = (await messageModel.listByConversation(conversation.id)).find((m) => Number(m.id) === Number(req.params.messageId));
    if (!msg || msg.role !== 'assistant') return res.status(404).json({ error: 'Resposta não encontrada.' });
    const cited = String(msg.sources || '').split(',').filter((x) => /^\d+$|^[ks]:/.test(x)).length;
    const gravou = await aiRatingModel.set(req.user.id, msg.id, { rating: valor || 0, reason, cited });
    if (!gravou) return res.status(503).json({ error: 'A avaliação das respostas ainda não está disponível neste servidor.' });
    res.json({ messageId: Number(msg.id), rating: valor ? { rating: valor, reason } : null });
  } catch (err) { next(err); }
}

module.exports = { listConversations, createConversation, getMessages, renameConversation, deleteConversation, sendMessage, regenerateMessage, rateMessage };
