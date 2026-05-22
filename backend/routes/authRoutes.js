const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const PasswordReset = require('../models/PasswordReset');
const { protect, restrictTo } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });

const generateToken = (id) => {
    return jwt.sign({ id }, 'super_secret_jwt_key_123', { expiresIn: '30d' });
};

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await Employee.findOne({ email });
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put('/profile', protect, upload.single('profilePicture'), async (req, res) => {
    try {
        const user = await Employee.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (req.body.newPassword && req.body.newPassword.trim() !== '') {
            if (!req.body.oldPassword) {
                return res.status(400).json({ message: 'Old password is required to change password' });
            }
            const isMatch = await bcrypt.compare(req.body.oldPassword, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Old password is incorrect' });
            }
            user.password = req.body.newPassword;
        }

        if (req.file) {
            user.profilePicture = `http://127.0.0.1:5050/uploads/${req.file.filename}`;
        }
        
        await user.save();
        res.json({
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            profilePicture: user.profilePicture,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.post('/reset-request', async (req, res) => {
    try {
        const user = await Employee.findOne({ email: req.body.email });
        if (!user) return res.status(404).json({ message: 'No account found with that email' });
        
        const existing = await PasswordReset.findOne({ employee: user._id, status: 'Pending' });
        if (existing) return res.status(400).json({ message: 'A pending request already exists for this account' });

        const request = new PasswordReset({ employee: user._id });
        await request.save();
        res.status(201).json({ message: 'Password reset requested successfully' });
    } catch(err) { res.status(500).json({ message: err.message }); }
});

router.get('/reset-requests', protect, restrictTo('Admin'), async (req, res) => {
    try {
        const requests = await PasswordReset.find({ status: 'Pending' }).populate('employee', 'firstName lastName email');
        res.json(requests);
    } catch(err) { res.status(500).json({ message: err.message }); }
});

router.put('/reset-requests/:id', protect, restrictTo('Admin'), async (req, res) => {
    try {
        const request = await PasswordReset.findById(req.params.id);
        if (!request) return res.status(404).json({ message: 'Request not found' });
        
        request.status = req.body.status;
        await request.save();
        
        if (req.body.status === 'Approved') {
            const user = await Employee.findById(request.employee);
            if(user) {
                user.password = 'password123';
                await user.save();
            }
        }
        res.json(request);
    } catch(err) { res.status(500).json({ message: err.message }); }
});

router.post('/seed', async (req, res) => {
    try {
        const adminExists = await Employee.findOne({ email: 'admin@nexus.com' });
        if (adminExists) return res.status(400).json({ message: 'Admin already exists' });

        const admin = await Employee.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@nexus.com',
            password: 'password123',
            role: 'Admin',
            department: 'Management',
            designation: 'CEO',
            salary: 150000
        });
        res.status(201).json({ message: 'Admin seeded', admin });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
