const Comment = require('../models/comment');

exports.create = async (req, res) => {
  const c = await Comment.create({
    user_id: req.user.id,
    reference_type: req.body.reference_type, // 'Task' | 'Project' | 'Milestone'
    reference_id: req.body.reference_id,
    content: req.body.content
  });
  res.status(201).json({ success: true, comment: c });
};

exports.list = async (req, res) => {
  const { reference_type, reference_id } = req.query;
  const list = await Comment.find({ reference_type, reference_id })
    .populate('user_id', 'name profile_picture')
    .sort({ timestamp: 1 });
  res.json({ success: true, comments: list });
};
