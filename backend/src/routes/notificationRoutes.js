const router = require('express').Router();
const notificationController = require('../controllers/notificationController');
const { requireAuth } = require('../middlewares/auth');
router.use(requireAuth);
router.get('/', notificationController.list);
router.post('/read', notificationController.markRead);
module.exports = router;
