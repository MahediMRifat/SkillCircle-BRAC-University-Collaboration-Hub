// models/project.js
const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },

    creator_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    status: { type: String, enum: ['active', 'completed', 'pitched'], default: 'active' },

    // ✅ default public
    visibility: { type: String, enum: ['public', 'group-only', 'draft'], default: 'public' },

    photo: { type: String, default: '' },
    githubLink: { type: String, default: '' },
    otherLinks: [{ type: String }],

    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    pending_join_requests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', ProjectSchema);
