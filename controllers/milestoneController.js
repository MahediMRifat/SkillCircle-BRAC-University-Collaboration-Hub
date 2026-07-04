const Milestone = require('../models/milestone');

exports.create = async (req, res) => {
  const m = await Milestone.create({ ...req.body });
  res.status(201).json({ success: true, milestone: m });
};

exports.listByProject = async (req, res) => {
  const list = await Milestone.find({ project_id: req.params.projectId }).sort({ due_date: 1 });
  res.json({ success: true, milestones: list });
};

exports.update = async (req, res) => {
  const m = await Milestone.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, milestone: m });
};

exports.remove = async (req, res) => {
  await Milestone.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};
