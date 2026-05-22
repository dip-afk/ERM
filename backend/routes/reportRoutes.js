const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Employee = require('../models/Employee');
const Project = require('../models/Project');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', protect, restrictTo('Admin', 'Manager'), async (req, res) => {
    try {
        // Aggregate 1: Tasks by Status
        const tasksByStatus = await Task.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);

        // Aggregate 2: Top performers (Employees with most 'Done' tasks)
        const topPerformers = await Task.aggregate([
            { $match: { status: 'Done', assignedTo: { $exists: true } } },
            { $group: { _id: "$assignedTo", completedTasks: { $sum: 1 } } },
            { $sort: { completedTasks: -1 } },
            { $limit: 5 }
        ]);

        const populatedPerformers = await Employee.populate(topPerformers, { path: '_id', select: 'firstName lastName department' });

        // Aggregate 3: Projects by Status
        const projectsByStatus = await Project.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);

        res.json({
            tasksByStatus: tasksByStatus.map(t => ({ name: t._id, value: t.count })),
            topPerformers: populatedPerformers.map(p => ({
                name: p._id ? `${p._id.firstName} ${p._id.lastName}` : 'Unknown',
                department: p._id?.department || 'N/A',
                completedTasks: p.completedTasks
            })),
            projectsByStatus: projectsByStatus.map(p => ({ name: p._id, value: p.count }))
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
