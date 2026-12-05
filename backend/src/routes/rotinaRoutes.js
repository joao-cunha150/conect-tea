// Minha Rotina: rotinas visuais por conta (requireAuth). Cada conta só vê e altera as próprias rotinas.
const router = require('express').Router();
const c = require('../controllers/rotinaController');
const { requireAuth } = require('../middlewares/auth');
const { rateLimit } = require('../middlewares/rateLimit');
const { idParam } = require('../utils/validators');

router.param('id', idParam);
router.param('atividadeId', idParam);
router.use(requireAuth);
// Limite de alterações por conta (uso normal fica muito abaixo; protege contra uso automatizado).
const escrita = rateLimit({ name: 'rotina-escrita', windowMs: 60 * 1000, max: 120, withIp: false,
  key: (req) => (req.user ? `u${req.user.id}` : null), message: 'Muitas alterações em pouco tempo. Aguarde um minuto.' });

router.get('/status', c.status);
router.get('/', c.list);
router.post('/', escrita, c.create);
router.get('/:id', c.get);
router.put('/:id', escrita, c.update);
router.delete('/:id', escrita, c.remove);
router.post('/:id/recomecar', escrita, c.restart);
router.put('/:id/ordem', escrita, c.reorder);
router.post('/:id/atividades', escrita, c.addStep);
router.put('/:id/atividades/:atividadeId', escrita, c.updateStep);
router.put('/:id/atividades/:atividadeId/concluida', escrita, c.setDone);
router.delete('/:id/atividades/:atividadeId', escrita, c.removeStep);
module.exports = router;
