const router = require('express').Router();
const favoriteController = require('../controllers/favoriteController');
const { requireAuth } = require('../middlewares/auth');
router.use(requireAuth);
router.get('/', favoriteController.list);
module.exports = router;
