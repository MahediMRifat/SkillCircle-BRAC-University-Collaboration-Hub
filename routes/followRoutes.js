// routes/api/followRoutes.js
const express = require('express');
const router = express.Router();
const protect = require('../../middlewares/authMiddleware');
const {
  sendFollowRequest,
  acceptFollowRequest,
  rejectFollowRequest,
  unfollowUser,
  getStatus,
  getFollowers,
  getFollowing,
} = require('../../controllers/followController'); // <- EXACT name

// Send follow request to :targetId
router.post('/:targetId', protect, sendFollowRequest);

// Accept / reject a request from :followerId (only target can act)
router.post('/:followerId/accept', protect, acceptFollowRequest);
router.post('/:followerId/reject', protect, rejectFollowRequest);

// Unfollow (only follower can unfollow)
router.delete('/:targetId', protect, unfollowUser);

// Status & lists
router.get('/status/:targetId', protect, getStatus);
router.get('/followers/:userId', protect, getFollowers);
router.get('/following/:userId', protect, getFollowing);

module.exports = router;
