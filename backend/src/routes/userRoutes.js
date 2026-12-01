const router = require('express').Router();
const userController = require('../controllers/userController');
const care = require('../controllers/careController');
const { requireAuth } = require('../middlewares/auth');
const { limiters } = require('../middlewares/rateLimit');
router.use(requireAuth);
router.put('/profile', userController.updateProfile);
router.put('/password', limiters.trocarSenha, userController.changePassword);
// Meus dados (LGPD): exportar tudo em JSON e excluir a própria conta (exige senha; limite contra adivinhação da senha).
router.get('/me/export', limiters.exportarDados, userController.exportData);
router.delete('/me', limiters.trocarSenha, userController.deleteAccount);
router.get('/settings', userController.getSettings);
router.put('/settings', userController.updateSettings);
router.get('/plan', care.getPlan);
router.put('/plan', care.putPlan);
module.exports = router;
