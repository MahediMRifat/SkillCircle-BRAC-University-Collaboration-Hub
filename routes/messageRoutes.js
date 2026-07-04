const express = require('express');
const router = express.Router();
const protect = require('../../middlewares/authMiddleware');
const {
  start, listConversations, getMessages, sendMessage
} = require('../../controllers/messageController');

router.post('/start/:userId', protect, start);
router.get('/conversations', protect, listConversations);
router.get('/:conversationId', protect, getMessages);
router.post('/:conversationId', protect, sendMessage);

module.exports = router;
