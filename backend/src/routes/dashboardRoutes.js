const router = require('express').Router();
const dashboardController = require('../controllers/dashboardController');
const { requireAuth } = require('../middlewares/auth');
router.get('/', requireAuth, dashboardController.get);
module.exports = router;
