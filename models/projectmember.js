const mongoose = require('mongoose');

const ProjectMemberSchema = new mongoose.Schema({
    project_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role_in_project: { type: String, enum: ['leader', 'contributor'], default: 'contributor' }
});

module.exports = mongoose.model('ProjectMember', ProjectMemberSchema);
