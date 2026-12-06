// Progresso nos conteúdos (favoritos, histórico e "continuar"), por conta (requireAuth).
const router = require('express').Router();
const c = require('../controllers/conteudoController');
const { requireAuth } = require('../middlewares/auth');
const { rateLimit } = require('../middlewares/rateLimit');

router.use(requireAuth);
const escrita = rateLimit({ name: 'conteudo-escrita', windowMs: 60 * 1000, max: 120, withIp: false,
  key: (req) => (req.user ? `u${req.user.id}` : null), message: 'Muitas alterações em pouco tempo. Aguarde um minuto.' });

router.get('/status', c.status);
router.get('/', c.list);
router.delete('/historico', escrita, c.clearHistory);
router.post('/:tipo/:ref/visita', escrita, c.visit);
router.put('/:tipo/:ref', escrita, c.mark);
module.exports = router;
