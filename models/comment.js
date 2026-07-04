const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reference_type: { type: String, enum: ['Task', 'Project', 'Milestone'], required: true },
  reference_id: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'reference_type' },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Comment', CommentSchema);