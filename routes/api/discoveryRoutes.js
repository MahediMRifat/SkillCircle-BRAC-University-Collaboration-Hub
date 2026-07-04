const router = require('express').Router();
const ctrl = require('../../controllers/discoveryController');
const protect = require('../../middlewares/authMiddleware');

router.get('/search', protect, ctrl.search);
router.get('/trending', protect, ctrl.trending);

module.exports = router;
