const mongoose = require('mongoose');

const MilestoneSchema = new mongoose.Schema({
    project_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    title: { type: String, required: true },
    status: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
    due_date: { type: Date }
});

module.exports = mongoose.model('Milestone', MilestoneSchema);
