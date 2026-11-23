// Modo crise: pessoa de confiança e aviso por e-mail. Tudo exige login.
// Dois limites separados: editar o cadastro NUNCA pode atrapalhar um aviso (careController ainda limita os envios: 1 a cada 10 min, 5 por dia, 3 por dia por destinatário).
const router = require('express').Router();
const care = require('../controllers/careController');
const { requireAuth } = require('../middlewares/auth');
const { rateLimit } = require('../middlewares/rateLimit');
router.use(requireAuth);
const porUsuario = (name, max, message) => rateLimit({ name, windowMs: 60 * 1000, max, withIp: false, key: (req) => (req.user ? `u${req.user.id}` : null), message });
const editar = porUsuario('crise-cadastro', 30, 'Muitas alterações em pouco tempo. Aguarde um minuto.');
const enviar = porUsuario('crise-envio', 6, 'Muitas tentativas de envio em pouco tempo. Aguarde um minuto.');
router.get('/contact', care.getContact);
router.put('/contact', editar, care.putContact);
router.delete('/contact', care.deleteContact);
router.post('/alert', enviar, care.sendAlert);
module.exports = router;
