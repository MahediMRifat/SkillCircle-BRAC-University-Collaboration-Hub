const mongoose = require('mongoose');

const ProjectTagSchema = new mongoose.Schema({
    project_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    tag_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }
});

module.exports = mongoose.model('ProjectTag', ProjectTagSchema);
