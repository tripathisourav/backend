const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [true, 'username already exists'],
        required: [true, 'username is required'],
        lowercase: true,
        trim: true,
        minlength: [3, 'username must be at least 3 characters'],
        maxlength: [30, 'username must be at most 30 characters'],
    },
    email: {
        type: String,
        unique: [true, 'email already exists'],
        required: [true, 'email is required'],
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: [true, 'password is required'],
        select: false,
    },
    passwordChangedAt: {
        type: Date,
    },
    refreshToken: {
        type: String,
    },
    name: {
        type: String,
        trim: true,
        maxlength: [50, 'name must be at most 50 characters'],
        default: '',
    },
    bio: {
        type: String,
        maxlength: [150, 'bio must be at most 150 characters'],
        default: '',
    },
    // Links array for profile (website, social links)
    links: [{
        label: { type: String, trim: true, maxlength: 30 },
        url: { type: String, trim: true, maxlength: 200 },
    }],
    avatar: {
        url: {
            type: String,
            default: 'https://ik.imagekit.io/yotm0kiwn/defaultUser.webp',
        },
        fileId: { type: String, default: '' },
    },
    isPrivate: {
        type: Boolean,
        default: false,
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'moderator'],
        default: 'user',
    },
    // Close friends list - users who can view close-friends-only stories
    closeFriends: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'instaUsers',
        },
    ],
    // Counters updated via $inc only when edge writes happen
    counters: {
        postsCount: { type: Number, default: 0 },
        followersCount: { type: Number, default: 0 },
        followingCount: { type: Number, default: 0 },
    },
    // User settings (privacy, notifications, etc.)
    settings: {
        // Who can comment: 'everyone' | 'followers' | 'following' | 'none'
        whoCanComment: {
            type: String,
            enum: ['everyone', 'followers', 'following', 'none'],
            default: 'everyone',
        },
        // Who can send DMs: 'everyone' | 'followers' | 'following' | 'none'
        whoCanMessage: {
            type: String,
            enum: ['everyone', 'followers', 'following', 'none'],
            default: 'everyone',
        },
        // Show activity status (online/last seen)
        showActivityStatus: { type: Boolean, default: true },
        // Story controls
        allowStoryReplies: {
            type: String,
            enum: ['everyone', 'followers', 'none'],
            default: 'everyone',
        },
        allowStorySharing: { type: Boolean, default: true },
        // Hidden words for comments/messages
        hiddenWords: [{ type: String, trim: true, lowercase: true }],
    },
}, { timestamps: true });

// Indexes
// userSchema.index({ username: 1 }, { unique: true });
// userSchema.index({ email: 1 }, { unique: true });
// For suggestions/search
userSchema.index({ username: 'text', name: 'text' });

const userModel = mongoose.model('instaUsers', userSchema);

module.exports = userModel;