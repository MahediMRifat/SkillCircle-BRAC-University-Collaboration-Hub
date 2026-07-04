const mongoose = require('mongoose');

const SkillSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, enum: ['skill', 'tool', 'research_area'], required: true },
    trending_score: { type: Number, default: 0 }
});

module.exports = mongoose.model('Skill', SkillSchema);
