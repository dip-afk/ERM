const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    category: { type: String, default: 'Uncategorized' },
    progress: { type: Number, default: 0 },
    status: { type: String, enum: ['Planning', 'Active', 'Completed'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
