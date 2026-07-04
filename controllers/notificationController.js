const Notification = require('../models/notification');

exports.mine = async (req, res) => {
  try {
    const list = await Notification.find({ user_id: req.user.userId }).sort({ created_at: -1 }).limit(50);
    res.json({ success: true, notifications: list });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.markRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { is_read: true });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
