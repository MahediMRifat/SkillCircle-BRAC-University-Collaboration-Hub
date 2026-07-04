// routes/api/notificationRoutes.js
const express = require('express');
const router = express.Router();
const protect = require('../../middlewares/authMiddleware');
const Notification = require('../../models/notification');

router.get('/mine', protect, async (req, res) => {
  try {
    const items = await Notification.find({ user_id: req.user.userId })
      .sort({ created_at: -1 })
      .populate('actor_id', 'name profile_picture');
    res.json({ success: true, notifications: items });
  } catch (e) {
    console.error('GET /notifications/mine error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
});

router.post('/:id/read', protect, async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.userId },
      { $set: { is_read: true } },
      { new: true }
    );
    res.json({ success: true });
  } catch (e) {
    console.error('POST /notifications/:id/read error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
