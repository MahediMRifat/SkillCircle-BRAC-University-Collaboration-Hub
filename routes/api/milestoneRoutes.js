const router = require('express').Router();
const ctrl = require('../../controllers/milestoneController');
const protect = require('../../middlewares/authMiddleware');

router.post('/', protect, ctrl.create);
router.get('/project/:projectId', protect, ctrl.listByProject);
router.put('/:id', protect, ctrl.update);
router.delete('/:id', protect, ctrl.remove);

module.exports = router;
