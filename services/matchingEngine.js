const mongoose = require('mongoose');
const UserSkill = require('../models/userskill');
const User = require('../models/User');
const Skill = require('../models/skill');

async function topMatchesForUser(userId, { limit = 10 } = {}) {
  const mine = await UserSkill.find({ user_id: userId }).populate('skill_id', 'name');
  const mySkillNames = mine.map(x => x.skill_id?.name).filter(Boolean);
  if (!mySkillNames.length) return [];

  const agg = await UserSkill.aggregate([
    { $match: { user_id: { $ne: new mongoose.Types.ObjectId(userId) } } },
    { $lookup: { from: 'skills', localField: 'skill_id', foreignField: '_id', as: 's' } },
    { $unwind: '$s' },
    { $match: { 's.name': { $in: mySkillNames } } },
    { $group: { _id: '$user_id', skills: { $addToSet: '$s.name' }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: limit }
  ]);

  const users = await User.find({ _id: { $in: agg.map(a => a._id) } })
    .select('name email profile_picture bio status activity_score');

  return agg.map(a => {
    const u = users.find(x => String(x._id) === String(a._id));
    const score = Math.min(100, Math.round((a.count / mySkillNames.length) * 100)) + (u?.activity_score || 0) * 0.5;
    return { user: u, matchingSkills: a.skills, matchCount: a.count, score: Math.round(score) };
  }).sort((x,y)=> y.score-x.score);
}

module.exports = { topMatchesForUser };
