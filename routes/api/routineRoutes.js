// routes/api/routineRoutes.js
const router = require('express').Router();
const protect = require('../../middlewares/authMiddleware');
const ctrl = require('../../controllers/routineController');

// My routine
router.get('/me', protect, ctrl.getMine);
router.post('/me', protect, ctrl.setMine);

// Common free slots for a project
router.get('/project/:projectId/free-slots', protect, ctrl.projectCommonFree);

module.exports = router;
