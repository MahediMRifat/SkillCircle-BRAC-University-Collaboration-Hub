// controllers/meetingController.js
const Meeting = require('../models/meeting');

exports.create = async (req, res) => {
  try {
    const { group_id, title, scheduled_time, location } = req.body;
    if (!group_id || !title || !scheduled_time) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    const meeting = await Meeting.create({
      group_id,
      title,
      scheduled_time,
      location: location || '',
      confirmed: false,
    });
    res.status(201).json({ success: true, meeting });
  } catch (e) {
    console.error('meetings.create error:', e);
    res.status(400).json({ success: false, message: e.message });
  }
};

exports.byProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const list = await Meeting.find({ group_id: projectId }).sort({ scheduled_time: 1 });
    res.json({ success: true, meetings: list });
  } catch (e) {
    console.error('meetings.byProject error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

// trivial placeholder suggestion endpoint
exports.suggest = async (req, res) => {
  try {
    const now = new Date();
    const in2d = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    res.json({
      success: true,
      suggestion: {
        start: in2d,
        durationMinutes: 60,
        note: 'Auto-suggested slot in ~2 days',
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
