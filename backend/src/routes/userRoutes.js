const router = require('express').Router();
const userController = require('../controllers/userController');
const { requireAuth } = require('../middlewares/auth');
router.use(requireAuth);
router.put('/profile', userController.updateProfile);
router.put('/password', userController.changePassword);
router.get('/settings', userController.getSettings);
router.put('/settings', userController.updateSettings);
module.exports = router;
