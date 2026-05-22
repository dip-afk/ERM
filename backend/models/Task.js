const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    category: { type: String, default: 'General' },
    priority: { type: String, default: 'Normal' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    status: { type: String, enum: ['Assigned', 'Accepted', 'InProgress', 'Paused', 'Done'], default: 'Assigned' },
    timeSpent: { type: Number, default: 0 } // in seconds
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);
