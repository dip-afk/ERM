const express = require('express');
const router = express.Router();
const SystemConfig = require('../models/SystemConfig');
const { protect, restrictTo } = require('../middleware/auth');

// GET all config
router.get('/', protect, async (req, res) => {
    try {
        const configs = await SystemConfig.find();
        const configMap = {};
        configs.forEach(c => {
            configMap[c.key] = c.value;
        });
        
        // Ensure defaults exist if not set
        if (!configMap['taskCategories']) configMap['taskCategories'] = ['Operations', 'Development', 'Design', 'Marketing'];
        if (!configMap['priorities']) configMap['priorities'] = ['Low', 'Normal', 'High', 'Urgent'];

        res.json(configMap);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST to update a specific key's array
router.post('/:key', protect, restrictTo('Admin'), async (req, res) => {
    try {
        const { values } = req.body;
        if (!Array.isArray(values)) return res.status(400).json({ message: 'Values must be an array' });
        
        const config = await SystemConfig.findOneAndUpdate(
            { key: req.params.key },
            { value: values },
            { new: true, upsert: true }
        );
        res.json(config);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
