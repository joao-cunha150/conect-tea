const router = require('express').Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middlewares/auth');
router.use(requireAuth, requireRole('admin'));
router.get('/stats', adminController.stats);
router.get('/users', adminController.listUsers);
router.put('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);
module.exports = router;
