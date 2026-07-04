const mongoose = require('mongoose');

const MeetingSchema = new mongoose.Schema({
    group_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    title: { type: String, required: true },
    scheduled_time: { type: Date, required: true },
    location: { type: String },
    confirmed: { type: Boolean, default: false }
});

module.exports = mongoose.model('Meeting', MeetingSchema);
