const mongoose = require('mongoose');

const UserBadgeSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    badge_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Badge' },
    earned_date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('UserBadge', UserBadgeSchema);
