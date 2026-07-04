const router = require('express').Router();
const ctrl = require('../../controllers/meetingController');
const protect = require('../../middlewares/authMiddleware');

router.post('/', protect, ctrl.create);
router.get('/project/:projectId', protect, ctrl.byProject); // uses group_id = projectId
router.get('/suggest/:projectId', protect, ctrl.suggest);

module.exports = router;
