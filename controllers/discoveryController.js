const Project = require('../models/project');

exports.search = async (req, res) => {
  const q = (req.query.q || '').trim();
  const filter = q ? { $text: { $search: q }, visibility: { $ne: 'draft' } } : { visibility: { $ne: 'draft' } };
  const list = await Project.find(filter).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, projects: list });
};

exports.trending = async (req, res) => {
  // Simple: newest public projects
  const list = await Project.find({ visibility: 'public' }).sort({ createdAt: -1 }).limit(12);
  res.json({ success: true, projects: list });
};
