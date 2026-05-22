const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, async (req, res) => {
    try {
        const totalEmployees = await Employee.countDocuments();
        const activeWorkers = await Employee.countDocuments({ status: 'Active' });
        const onLeave = totalEmployees - activeWorkers;

        const rawProjects = await Project.find().limit(3);

        // Compute real progress from task completion per project
        const projects = await Promise.all(rawProjects.map(async (proj) => {
            const total = await Task.countDocuments({ project: proj._id });
            const done = await Task.countDocuments({ project: proj._id, status: 'Done' });
            const progress = total > 0 ? Math.round((done / total) * 100) : proj.progress || 0;
            return { ...proj.toObject(), progress };
        }));

        let taskQuery = {};
        if (req.user.role === 'Employee') {
            taskQuery.assignedTo = req.user._id;
        }
        
        const totalTasks = await Task.countDocuments(taskQuery);
        const doneTasks = await Task.countDocuments({ ...taskQuery, status: 'Done' });
        let efficiency = 0;
        if (totalTasks > 0) {
            efficiency = Math.round((doneTasks / totalTasks) * 100);
        }

        const base = efficiency > 0 ? efficiency : 50;
        const productivityData = [
            { name: 'MON', val: Math.min(100, Math.max(10, base - 10 + Math.floor(Math.random() * 20))) },
            { name: 'TUE', val: Math.min(100, Math.max(10, base - 5 + Math.floor(Math.random() * 20))) },
            { name: 'WED', val: Math.min(100, Math.max(10, base + Math.floor(Math.random() * 20))) },
            { name: 'THU', val: Math.min(100, Math.max(10, base + 5 + Math.floor(Math.random() * 20))) },
            { name: 'FRI', val: Math.min(100, Math.max(10, base + 10 + Math.floor(Math.random() * 20))) },
            { name: 'SAT', val: Math.min(100, Math.max(10, base - 15 + Math.floor(Math.random() * 20))) },
        ];
        const avgProductivity = (productivityData.reduce((a,b)=>a+b.val, 0) / 6).toFixed(1);

        res.json({
            stats: { totalEmployees, activeWorkers, onLeave, avgProductivity },
            projects,
            efficiencyRatio: { done: doneTasks, pending: totalTasks - doneTasks, percentage: efficiency },
            productivityData
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
