// controllers/analyticsController.js
const Task = require('../models/task');
const UserBadge = require('../models/userbadge');
const Project = require('../models/project');

exports.leaderboard = async (_req, res) => {
  try {
    const doneAgg = await Task.aggregate([
      { $match: { status: 'done' } },
      { $group: { _id: '$assigned_to', done: { $sum: 1 } } }
    ]);

    const badgesAgg = await UserBadge.aggregate([
      { $group: { _id: '$user_id', bcount: { $sum: 1 } } }
    ]);

    const projectsAgg = await Project.aggregate([
      { $group: { _id: '$creator_id', pcount: { $sum: 1 } } }
    ]);

    const map = new Map();
    const add = (id, key, val) => {
      if (!id) return;
      const k = String(id);
      if (!map.has(k)) map.set(k, { user_id: k, bcount: 0, pcount: 0, done: 0 });
      map.get(k)[key] += val;
    };

    doneAgg.forEach(x => add(x._id, 'done', x.done || 0));
    badgesAgg.forEach(x => add(x._id, 'bcount', x.bcount || 0));
    projectsAgg.forEach(x => add(x._id, 'pcount', x.pcount || 0));

    const arr = [...map.values()]
      .map(v => ({ ...v, score: v.bcount * 3 + v.done * 1 + v.pcount * 2 }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    res.json({ success: true, leaderboard: arr });
  } catch (e) {
    console.error('leaderboard error:', e);
    res.status(500).json({ success: false, message: 'Failed to build leaderboard' });
  }
};
