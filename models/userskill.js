const mongoose = require('mongoose');

const UserSkillSchema = new mongoose.Schema({
    user_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    },
    skill_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Skill',
        required: true 
    },
    proficiency: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert'],
        default: 'intermediate'
    },
    experience_years: {
        type: Number,
        min: 0,
        default: 0
    }
}, {
    timestamps: true
});

// Compound index to ensure unique user-skill combinations
UserSkillSchema.index({ user_id: 1, skill_id: 1 }, { unique: true });

module.exports = mongoose.model('UserSkill', UserSkillSchema);