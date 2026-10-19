const router = require('express').Router();
const categoryController = require('../controllers/categoryController');
const { requireAuth, requireRole } = require('../middlewares/auth');
router.get('/', categoryController.list);
router.post('/', requireAuth, requireRole('admin'), categoryController.create);
router.delete('/:id', requireAuth, requireRole('admin'), categoryController.remove);
module.exports = router;
