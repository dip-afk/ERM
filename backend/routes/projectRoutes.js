const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });
        
        // Attach tasks for each project
        const projectsWithTasks = await Promise.all(projects.map(async (proj) => {
            const tasks = await Task.find({ project: proj._id })
                .populate('assignedTo', 'firstName lastName')
                .select('title status assignedTo');
            return { ...proj.toObject(), tasks };
        }));
        
        res.json(projectsWithTasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', protect, restrictTo('Admin', 'Manager'), async (req, res) => {
    try {
        const project = await Project.create(req.body);
        res.status(201).json(project);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
