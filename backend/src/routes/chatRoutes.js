const router = require('express').Router();
const { idParam } = require('../utils/validators');
const chatController = require('../controllers/chatController');
router.param('id', idParam);
const { requireAuth } = require('../middlewares/auth');
const { limiters } = require('../middlewares/rateLimit');
router.use(requireAuth);
router.get('/conversations', chatController.listConversations);
router.post('/conversations', chatController.createConversation);
router.get('/conversations/:id', chatController.getMessages);
router.put('/conversations/:id', chatController.renameConversation);
router.delete('/conversations/:id', chatController.deleteConversation);
router.post('/conversations/:id/messages', limiters.iaPorMinuto, limiters.iaPorDia, chatController.sendMessage);
// Regenera uma resposta da IA usando o histórico GRAVADO no banco (nunca o enviado pelo navegador) e salva a nova versão.
router.param('messageId', idParam);
router.post('/conversations/:id/messages/:messageId/regenerate', limiters.iaPorMinuto, limiters.iaPorDia, chatController.regenerateMessage);
// Avaliação 👍/👎 de uma resposta da IA (migração 011). Não consome a cota da IA; só a dona da conversa avalia.
router.put('/conversations/:id/messages/:messageId/rating', chatController.rateMessage);
module.exports = router;
