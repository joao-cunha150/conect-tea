const router = require('express').Router();
const authController = require('../controllers/authController');
const { requireAuth } = require('../middlewares/auth');
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.get('/me', requireAuth, authController.me);
module.exports = router;
