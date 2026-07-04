const router = require('express').Router();
const protect = require('../../middlewares/authMiddleware');
const ctrl = require('../../controllers/skillController');

router.get('/all', protect, ctrl.all);
router.post('/add', protect, ctrl.addToMe);
router.get('/my', protect, ctrl.mine);
router.get('/my-skills', protect, ctrl.mine); // alias
router.delete('/:id', protect, ctrl.remove);
router.get('/matches', protect, ctrl.matches);

module.exports = router;
