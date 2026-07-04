// models/notification.js
const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  user_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // receiver
  actor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },                 // who triggered it
  type: {
    type: String,
    enum: [
      'task_due',
      'match_found',
      'comment_received',
      'follow_request',
      'follow_accepted',
      'project_join_request',
      'project_join_accepted',
      'project_join_rejected',
      'message',
    ],
    required: true,
  },
  ref_type: { type: String }, // 'user' | 'project' | 'task'
  ref_id:   { type: mongoose.Schema.Types.ObjectId },
  message:  { type: String, default: '' },
  is_read:  { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Notification', NotificationSchema);
