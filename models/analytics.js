const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema({
    group_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    completion_rate: { type: Number },
    avg_task_completion_time: { type: Number },
    engagement_score: { type: Number }
});

module.exports = mongoose.model('Analytics', AnalyticsSchema);
