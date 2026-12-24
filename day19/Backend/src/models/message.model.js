const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'Sender is required'],
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'Recipient is required'],
    },
    content: {
        type: String,
        trim: true,
        default: '',
    },
    mediaUrl: {
        type: String,
        default: '',
    },
    mediaType: {
        type: String,
        enum: ['image', 'video', 'none'],
        default: 'none',
    },
    isRead: {
        type: Boolean,
        default: false,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

// Indexes for efficient querying
messageSchema.index({ sender: 1, recipient: 1 });
messageSchema.index({ recipient: 1, createdAt: 1 });
messageSchema.index({ sender: 1, createdAt: -1 });

const messageModel = mongoose.model('messages', messageSchema);

module.exports = messageModel;