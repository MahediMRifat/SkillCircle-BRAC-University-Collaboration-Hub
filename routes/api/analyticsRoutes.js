// routes/api/analytics.js
const router = require('express').Router();
const protect = require('../../middlewares/authMiddleware');
const ctrl = require('../../controllers/analyticsController');

router.get('/leaderboard', protect, ctrl.leaderboard);

module.exports = router;
