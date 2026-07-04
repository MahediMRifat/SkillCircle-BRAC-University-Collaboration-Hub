// controllers/messageController.js
const Message = require('../models/message');

const sendMessage = async (req, res) => {
  try {
    const { recipientId, text } = req.body;
    if (!recipientId || !text) {
      return res.status(400).json({ success: false, message: 'recipientId and text are required' });
    }
    const message = await Message.create({
      sender: req.user.id,
      recipient: recipientId,
      text,
    });

    const io = req.app.get('io');
    // Emit to recipient and sender rooms using the *same* event the client listens to
    io.to(`user:${recipientId}`).emit('message', message);
    io.to(`user:${req.user.id}`).emit('message', message);

    res.status(201).json({ success: true, message });
  } catch (err) {
    console.error('sendMessage error:', err);
    res.status(400).json({ success: false, message: err.message });
  }
};

const getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const me = req.user.id;
    const messages = await Message.find({
      $or: [
        { sender: me, recipient: userId },
        { sender: userId, recipient: me },
      ],
    }).sort({ createdAt: 1 });
    res.json({ success: true, messages });
  } catch (err) {
    console.error('getConversation error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { sendMessage, getConversation };
