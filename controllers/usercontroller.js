// controllers/usercontroller.js
const User = require('../models/User');
const Project = require('../models/project');

const pick = (obj, keys) => {
  const out = {};
  keys.forEach((k) => { if (obj[k] !== undefined) out[k] = obj[k]; });
  return out;
};

exports.getMe = async (req, res) => {
  try {
    // ✅ read "id" which middleware always sets
    const user = await User.findById(req.user.id).select('-password_hash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password_hash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ creator_id: req.user.id })
      .populate('creator_id', 'name')
      .populate('members', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, projects });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PATCH /api/users/me
exports.updateMe = async (req, res) => {
  try {
    const fields = pick(req.body, ['name', 'bio', 'location']);
    if (req.body.interests) {
      if (Array.isArray(req.body.interests)) fields.interests = req.body.interests;
      else if (typeof req.body.interests === 'string') {
        fields.interests = req.body.interests.split(',').map(s => s.trim()).filter(Boolean);
      }
    }
    const updated = await User.findByIdAndUpdate(req.user.id, fields, { new: true }).select('-password_hash');
    res.json({ success: true, user: updated });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

// POST /api/users/me/picture
exports.updateMyPicture = async (req, res) => {
  try {
    const url = req.file ? `/uploads/${req.file.filename}` : '';
    const updated = await User.findByIdAndUpdate(req.user.id, { profile_picture: url }, { new: true }).select('-password_hash');
    res.json({ success: true, user: updated });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

// GET /api/users/all  (discover)
exports.getAll = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } }).select('-password_hash');
    res.json({ success: true, users });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
