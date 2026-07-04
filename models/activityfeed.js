// models/activityfeed.js
const mongoose = require('mongoose');

const ActivityFeedSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['project_update', 'trending_project', 'new_member'] },
  reference_id: { type: mongoose.Schema.Types.ObjectId }, // <- plain ObjectId
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ActivityFeed', ActivityFeedSchema);
