const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect, restrictTo } = require('../middleware/auth');
const { createNotification } = require('./notificationRoutes');

router.get('/', protect, async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'Employee') {
            query.assignedTo = req.user._id;
        }
        const tasks = await Task.find(query).populate('project', 'title').populate('assignedTo', 'firstName lastName').populate('assignedBy', 'firstName lastName').sort({ createdAt: -1 });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', protect, restrictTo('Admin', 'Manager'), async (req, res) => {
    try {
        const task = new Task({ ...req.body, assignedBy: req.user._id });
        const created = await task.save();
        // Notify the assigned employee
        if (req.body.assignedTo) {
            await createNotification(
                req.body.assignedTo,
                `You have been assigned a new task: "${req.body.title}"`,
                'task',
                '/tasks'
            );
        }
        res.status(201).json(created);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', protect, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });
        
        if (req.user.role === 'Employee' && task.assignedTo.toString() !== req.user._id.toString()) {
             return res.status(403).json({ message: 'Not authorized' });
        }
        
        const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('project').populate('assignedTo').populate('assignedBy');
        
        // Notify the manager when employee updates status
        if (req.body.status && task.assignedBy) {
            await createNotification(
                task.assignedBy,
                `Task "${task.title}" status changed to ${req.body.status}`,
                'task',
                '/tasks'
            );
        }
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
