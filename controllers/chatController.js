const Conversation = require('../models/conversation');
const Message = require('../models/message');
const Notification = require('../models/notification');

const ensureTwo = (a, b) => [String(a), String(b)].sort();

exports.listConversations = async (req, res) => {
  try {
    const list = await Conversation.find({ participants: req.user.id })
      .sort({ updatedAt: -1 })
      .populate('participants', 'name email profile_picture');
    res.json({ success: true, conversations: list });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.getOrCreateDM = async (req, res) => {
  try {
    const otherId = req.params.otherId;
    const [x, y] = ensureTwo(req.user.id, otherId);

    let conv = await Conversation.findOne({ participants: { $all: [x, y] }, $expr: { $eq: [{ $size: '$participants' }, 2] } });
    if (!conv) {
      conv = await Conversation.create({ participants: [x, y] });
    }
    const full = await Conversation.findById(conv._id).populate('participants', 'name email profile_picture');
    res.json({ success: true, conversation: full });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.history = async (req, res) => {
  try {
    const { conversationId } = req.params;
    // ensure requester is a participant
    const conv = await Conversation.findById(conversationId);
    if (!conv || !conv.participants.map(String).includes(req.user.id))
      return res.status(403).json({ success: false, message: 'Forbidden' });

    const msgs = await Message.find({ conversation: conversationId }).sort({ createdAt: 1 });
    res.json({ success: true, messages: msgs });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.send = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { body } = req.body;

    const conv = await Conversation.findById(conversationId);
    if (!conv || !conv.participants.map(String).includes(req.user.id))
      return res.status(403).json({ success: false, message: 'Forbidden' });

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user.id,
      body,
      readBy: [req.user.id]
    });

    conv.lastMessage = body;
    await conv.save();

    // notify the other participant
    const other = conv.participants.find((p) => String(p) !== req.user.id);
    await Notification.create({
      user_id: other,
      type: 'message',
      payload: { conversationId, messageId: message._id, fromUser: req.user.id },
    });

    // push via socket
    const io = req.app.get('io');
    io.to(`user:${other}`).emit('dm:new', { conversationId, message });

    res.status(201).json({ success: true, message });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
