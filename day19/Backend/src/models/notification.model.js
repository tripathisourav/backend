const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'Recipient is required'],
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'Sender is required'],
    },
    type: {
        type: String,
        enum: ['like', 'comment', 'follow', 'mention', 'story_view', 'message'],
        required: [true, 'Notification type is required'],
    },
    relatedId: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'relatedModel',
        default: null,
    },
    relatedModel: {
        type: String,
        enum: ['Post', 'Comment', 'User', 'Story'],
        default: null,
    },
    isRead: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

// Indexes for efficient querying
notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ sender: 1 });

const notificationModel = mongoose.model('notifications', notificationSchema);

module.exports = notificationModel;