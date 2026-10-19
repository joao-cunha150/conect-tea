const router = require('express').Router();
const historyController = require('../controllers/historyController');
const { requireAuth } = require('../middlewares/auth');
router.use(requireAuth);
router.get('/', historyController.list);
router.delete('/', historyController.clear);
module.exports = router;
