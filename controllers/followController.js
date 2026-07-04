// controllers/followcontroller.js
const Follow = require('../models/follow');
const User = require('../models/User');
const Notification = require('../models/notification');

const sendFollowRequest = async (req, res) => {
  try {
    const followerId = req.user.userId || req.user.id;
    const { targetId } = req.params;
    if (String(followerId) === String(targetId)) {
      return res.status(400).json({ success: false, message: 'Cannot follow yourself' });
    }

    const target = await User.findById(targetId).select('_id');
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });

    let fr = await Follow.findOne({ follower: followerId, following: targetId });
    if (fr && fr.status === 'accepted') {
      return res.json({ success: true, follow: fr, state: 'following' });
    }
    // ✅ auto-accept
    if (!fr) fr = await Follow.create({ follower: followerId, following: targetId, status: 'accepted' });
    else { fr.status = 'accepted'; await fr.save(); }

    // Notify target that someone started following them
    try {
      await Notification.create({
        user_id: targetId,
        actor_id: followerId,
        type: 'follow_accepted',
        ref_type: 'user',
        ref_id: followerId,
        message: 'started following you',
      });
    } catch (_) {}

    res.json({ success: true, follow: fr, state: 'following' });
  } catch (e) {
    console.error('sendFollowRequest error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const acceptFollowRequest = async (_req, res) => {
  // kept for compatibility — no-op now
  return res.json({ success: true, message: 'Following is automatic now.' });
};
const rejectFollowRequest = async (_req, res) => {
  // no-op
  return res.json({ success: true, message: 'Following is automatic now.' });
};

const unfollowUser = async (req, res) => {
  try {
    const followerId = req.user.userId || req.user.id;
    const { targetId } = req.params;

    const fr = await Follow.findOne({ follower: followerId, following: targetId, status: 'accepted' });
    if (!fr) return res.status(404).json({ success: false, message: 'Follow not found' });

    await Follow.deleteOne({ _id: fr._id });
    res.json({ success: true, message: 'Unfollowed' });
  } catch (e) {
    console.error('unfollowUser error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const getStatus = async (req, res) => {
  try {
    const me = req.user.userId || req.user.id;
    const { targetId } = req.params;
    const doc = await Follow.findOne({ follower: me, following: targetId });
    const status = doc?.status === 'accepted' ? 'accepted' : 'none';
    res.json({ success: true, status, direction: 'outgoing' });
  } catch (e) {
    console.error('getStatus error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const docs = await Follow.find({ following: userId, status: 'accepted' })
      .populate('follower', 'name email profile_picture');
    res.json({ success: true, followers: docs.map(d => d.follower) });
  } catch (e) {
    console.error('getFollowers error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const getFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    const docs = await Follow.find({ follower: userId, status: 'accepted' })
      .populate('following', 'name email profile_picture');
    res.json({ success: true, following: docs.map(d => d.following) });
  } catch (e) {
    console.error('getFollowing error:', e);
    res.status(500).json({ success: false, message: e.message });
  }
};

module.exports = {
  sendFollowRequest,
  acceptFollowRequest,
  rejectFollowRequest,
  unfollowUser,
  getStatus,
  getFollowers,
  getFollowing,
};
