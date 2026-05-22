const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['task', 'leave', 'general'], default: 'general' },
    link: { type: String, default: '' },
    read: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
