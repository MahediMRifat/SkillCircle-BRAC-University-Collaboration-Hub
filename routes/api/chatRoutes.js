const router = require('express').Router();
const protect = require('../../middlewares/authMiddleware');
const ctrl = require('../../controllers/chatController');

router.get('/conversations', protect, ctrl.listConversations);
router.post('/dm/:otherId', protect, ctrl.getOrCreateDM);
router.get('/history/:conversationId', protect, ctrl.history);
router.post('/send/:conversationId', protect, ctrl.send);

module.exports = router;
