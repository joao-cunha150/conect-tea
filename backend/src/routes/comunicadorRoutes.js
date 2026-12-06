// Comunicador visual: cartões próprios e preferências, por conta (requireAuth).
const router = require('express').Router();
const c = require('../controllers/comunicadorController');
const { requireAuth } = require('../middlewares/auth');
const { rateLimit } = require('../middlewares/rateLimit');
const { idParam } = require('../utils/validators');

router.param('id', idParam);
router.use(requireAuth);
const escrita = rateLimit({ name: 'comunicador-escrita', windowMs: 60 * 1000, max: 120, withIp: false,
  key: (req) => (req.user ? `u${req.user.id}` : null), message: 'Muitas alterações em pouco tempo. Aguarde um minuto.' });

router.get('/', c.get);
router.put('/preferencias', escrita, c.savePrefs);
router.put('/cartoes/ordem', escrita, c.reorder);
router.post('/cartoes', escrita, c.addCard);
router.put('/cartoes/:id', escrita, c.updateCard);
router.delete('/cartoes/:id', escrita, c.removeCard);
module.exports = router;
