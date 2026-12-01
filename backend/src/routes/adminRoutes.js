const router = require('express').Router();
const { idParam } = require('../utils/validators');
const adminController = require('../controllers/adminController');
const meController = require('../controllers/meController');
const categoryController = require('../controllers/categoryController');
const aiRatingController = require('../controllers/aiRatingController');
router.param('id', idParam);
const { requireAuth, requireRole } = require('../middlewares/auth');
router.use(requireAuth, requireRole('admin'));
router.get('/stats', adminController.stats);
router.get('/users', adminController.listUsers);
router.put('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);
router.get('/categories', categoryController.listAdmin);
router.get('/feedback', meController.adminFeedback);
router.put('/feedback/:id/status', meController.adminFeedbackStatus);
// Avaliações das respostas da Conect IA: só contagens, sem texto das conversas e sem quem avaliou.
router.get('/ai-ratings', aiRatingController.summary);
module.exports = router;
