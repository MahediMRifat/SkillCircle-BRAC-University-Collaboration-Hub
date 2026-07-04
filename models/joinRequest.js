// models/joinRequest.js
const mongoose = require('mongoose');

const JoinRequestSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' }
}, { timestamps: true });

JoinRequestSchema.index({ project: 1, requester: 1 }, { unique: true });

module.exports = mongoose.model('JoinRequest', JoinRequestSchema);
