const router = require('express').Router();
const ctrl = require('../../controllers/commentController');
const protect = require('../../middlewares/authMiddleware');

router.post('/', protect, ctrl.create);
router.get('/', protect, ctrl.list);

module.exports = router;
