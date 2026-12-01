const router = require('express').Router();
const { idParam } = require('../utils/validators');
const resourceController = require('../controllers/resourceController');
router.param('id', idParam);
const { requireAuth, requireRole, optionalAuth } = require('../middlewares/auth');
router.get('/', resourceController.list);
// Gestão (antes de /:id): opções dos metadados e lista de rascunhos/publicações. Permissões conferidas no servidor.
router.get('/meta-options', requireAuth, requireRole('admin', 'professional'), resourceController.metaOptions);
router.get('/manage', requireAuth, requireRole('admin', 'professional'), resourceController.manage);
router.get('/:id', optionalAuth, resourceController.getById);
router.post('/', requireAuth, requireRole('admin', 'professional'), resourceController.create);
router.put('/:id', requireAuth, requireRole('admin', 'professional'), resourceController.update);
router.delete('/:id', requireAuth, requireRole('admin'), resourceController.remove);
router.post('/:id/favorite', requireAuth, resourceController.toggleFavorite);
module.exports = router;
