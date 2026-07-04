const Skill = require('../models/skill');
const UserSkill = require('../models/userskill');
const mongoose = require('mongoose');
const User = require('../models/User');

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
    .select('name email profile_picture bio status');

  return agg.map(a => {
    const u = users.find(x => String(x._id) === String(a._id));
    const score = Math.min(100, Math.round((a.count / mySkillNames.length) * 100));
    return { user: u, matchingSkills: a.skills, matchCount: a.count, score };
  });
}

exports.all = async (req,res)=>{
  const list = await Skill.find().sort({ name: 1 });
  res.json({ success:true, skills:list });
};

exports.addToMe = async (req,res)=>{
  const { skill_id, proficiency, experience_years } = req.body;
  const exists = await UserSkill.findOne({ user_id: req.user.id, skill_id });
  if (exists) return res.status(400).json({ success:false, message:'Skill already added' });
  const us = await UserSkill.create({ user_id: req.user.id, skill_id, proficiency, experience_years });
  res.status(201).json({ success:true, userSkill: us });
};

exports.mine = async (req,res)=>{
  const list = await UserSkill.find({ user_id: req.user.id })
    .populate('skill_id','name category trending_score')
    .sort({ createdAt: -1 });
  res.json({ success:true, userSkills:list });
};

exports.remove = async (req,res)=>{
  await UserSkill.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
  res.json({ success:true });
};

exports.matches = async (req,res)=>{
  const matches = await topMatchesForUser(req.user.id, { limit: 10 });
  res.json({ success:true, matches });
};
