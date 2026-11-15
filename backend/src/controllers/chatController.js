const conversationModel = require('../models/conversationModel');
const messageModel = require('../models/messageModel');
const { getChatCompletion } = require('../services/aiService');

async function listConversations(req, res, next) {
  try { res.json({ conversations: await conversationModel.listByUser(req.user.id) }); } catch (err) { next(err); }
}

async function createConversation(req, res, next) {
  try {
    const id = await conversationModel.create(req.user.id, req.body || {});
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
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: 'Título é obrigatório.' });
    await conversationModel.rename(req.params.id, req.user.id, title);
    res.json({ message: 'Conversa renomeada.' });
  } catch (err) { next(err); }
}

async function deleteConversation(req, res, next) {
  try { await conversationModel.remove(req.params.id, req.user.id); res.status(204).send(); } catch (err) { next(err); }
}

async function sendMessage(req, res, next) {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: 'Mensagem não pode ser vazia.' });
    const conversation = await conversationModel.findById(req.params.id, req.user.id);
    if (!conversation) return res.status(404).json({ error: 'Conversa não encontrada.' });

    await messageModel.add(conversation.id, 'user', content.trim());
    const history = await messageModel.listByConversation(conversation.id);
    const aiReply = await getChatCompletion(history.map((m) => ({ role: m.role, content: m.content })));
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
