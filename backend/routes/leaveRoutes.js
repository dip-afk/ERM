const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const { protect, restrictTo } = require('../middleware/auth');
const { createNotification } = require('./notificationRoutes');

router.get('/', protect, async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'Employee') {
            query.employee = req.user._id;
        }
        const leaves = await Leave.find(query).populate('employee', 'firstName lastName').populate('actionBy', 'firstName lastName').sort({ createdAt: -1 });
        res.json(leaves);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', protect, async (req, res) => {
    try {
        const leave = new Leave({ ...req.body, employee: req.user._id });
        const created = await leave.save();
        res.status(201).json(created);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', protect, restrictTo('Admin', 'Manager'), async (req, res) => {
    try {
        const leave = await Leave.findByIdAndUpdate(req.params.id, { status: req.body.status, actionBy: req.user._id }, { new: true }).populate('employee').populate('actionBy');
        if (!leave) return res.status(404).json({ message: 'Leave not found' });
        // Notify the employee about their leave decision
        await createNotification(
            leave.employee._id,
            `Your leave request has been ${req.body.status} by ${req.user.firstName} ${req.user.lastName}`,
            'leave',
            '/leaves'
        );
        res.json(leave);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
