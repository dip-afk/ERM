const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
    try {
        const employees = await Employee.find().select('-password').sort({ createdAt: -1 });
        res.json(employees);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id', protect, async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id).select('-password');
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        res.json(employee);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', protect, restrictTo('Admin', 'Manager'), async (req, res) => {
    const employee = new Employee({
        ...req.body,
        password: req.body.password || 'password123' 
    });
    try {
        const newEmployee = await employee.save();
        res.status(201).json(newEmployee);
    } catch (err) {
        if (err.code === 11000) {
           return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', protect, restrictTo('Admin', 'Manager'), async (req, res) => {
    try {
        if (req.body.password) { delete req.body.password; } // prevent password change from this route
        const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).select('-password');
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        res.json(employee);
    } catch (err) {
        if (err.code === 11000) {
           return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', protect, restrictTo('Admin', 'Manager'), async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        res.json({ message: 'Employee deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
