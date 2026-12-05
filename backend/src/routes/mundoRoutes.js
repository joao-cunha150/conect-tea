// Mundo TEA: progresso por conta (requireAuth). Cada conta só vê e altera o próprio progresso.
const router = require('express').Router();
const mundo = require('../controllers/mundoController');
const { requireAuth } = require('../middlewares/auth');
const { rateLimit } = require('../middlewares/rateLimit');

router.use(requireAuth);
const conclusoes = rateLimit({ name: 'mundo-conclusao', windowMs: 60 * 1000, max: 30, withIp: false,
  key: (req) => (req.user ? `u${req.user.id}` : null), message: 'Muitas atividades concluídas em pouco tempo. Aguarde um minuto.' });

router.get('/progresso', mundo.getProgress);
router.post('/desafios/:id/concluir', conclusoes, mundo.completeChallenge);
router.post('/historias/:id/concluir', conclusoes, mundo.completeStory);
module.exports = router;
