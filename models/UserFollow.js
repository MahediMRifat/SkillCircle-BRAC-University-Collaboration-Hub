// models/UserFollow.js
const mongoose = require('mongoose');

const UserFollowSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    following: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

UserFollowSchema.index({ follower: 1, following: 1 }, { unique: true });

module.exports = mongoose.model('UserFollow', UserFollowSchema);
