const conversationModel = require('../models/conversationModel');
const messageModel = require('../models/messageModel');
const resourceModel = require('../models/resourceModel');
const { geminiChat, toHttpError } = require('../services/aiService');
const v = require('../utils/validators');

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
    res.json({ conversation, messages: await messageModel.listByConversation(req.params.id) });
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
    let aiReply;
    try {
      // materiais REAIS da Biblioteca que combinam com a pergunta (a IA só pode citar estes)
      const resources = await resourceModel.suggestForText(content, 4).catch(() => []);
      aiReply = await geminiChat(history.map((m) => ({ role: m.role, content: m.content })), { resources });
    } catch (aiErr) {
      // Falha honesta: nada de resposta pronta. Remove a pergunta recém-salva para o usuário poder reenviar sem duplicar.
      await messageModel.remove(userMsgId, conversation.id).catch(() => {});
      throw toHttpError(aiErr);
    }
    await messageModel.add(conversation.id, 'assistant', aiReply);
    await conversationModel.touch(conversation.id);

    if (history.length === 1) {
      const autoTitle = content.trim().slice(0, 40) + (content.trim().length > 40 ? '…' : '');
      await conversationModel.rename(conversation.id, req.user.id, autoTitle);
    }
    res.json({ messages: await messageModel.listByConversation(conversation.id) });
  } catch (err) { next(err); }
}

module.exports = { listConversations, createConversation, getMessages, renameConversation, deleteConversation, sendMessage };
