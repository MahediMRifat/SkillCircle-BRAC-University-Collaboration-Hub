// routes/api/messageRoutes.js
const express = require('express');
const router = express.Router();
const protect = require('../../middlewares/authMiddleware');
const { sendMessage, getConversation } = require('../../controllers/messageController');

// send
router.post('/', protect, sendMessage);

// conversation with specific user
router.get('/:userId', protect, getConversation);

module.exports = router;
