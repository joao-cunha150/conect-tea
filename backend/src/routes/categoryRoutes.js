const router = require('express').Router();
const { idParam } = require('../utils/validators');
const categoryController = require('../controllers/categoryController');
router.param('id', idParam);
const { requireAuth, requireRole } = require('../middlewares/auth');
router.get('/', categoryController.list);
router.post('/', requireAuth, requireRole('admin'), categoryController.create);
router.delete('/:id', requireAuth, requireRole('admin'), categoryController.remove);
module.exports = router;
