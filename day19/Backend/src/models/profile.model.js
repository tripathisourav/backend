const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: true,
        unique: true,
        index: true,
    },
    // Avatar with fileId from ImageKit
    avatar: {
        url: {
            type: String,
            default: 'https://ik.imagekit.io/yotm0kiwn/defaultUser.webp',
        },
        fileId: { type: String, default: '' },
    },
    // Bio
    bio: {
        type: String,
        maxlength: [150, 'bio must be at most 150 characters'],
        default: '',
    },
    // Location
    location: {
        type: String,
        trim: true,
        maxlength: [50, 'location must be at most 50 characters'],
        default: '',
    },
    // Website link
    website: {
        type: String,
        trim: true,
        maxlength: [200, 'website must be at most 200 characters'],
        default: '',
    },
    // Posts count (counter, updated via $inc)
    postsCount: {
        type: Number,
        default: 0,
    },
    // Followers count (counter, updated via $inc)
    followersCount: {
        type: Number,
        default: 0,
    },
    // Following count (counter, updated via $inc)
    followingCount: {
        type: Number,
        default: 0,
    },
    // Privacy setting
    isPrivate: {
        type: Boolean,
        default: false,
    },
    // Verified badge
    isVerified: {
        type: Boolean,
        default: false,
    },
    // Account type
    accountType: {
        type: String,
        enum: ['personal', 'business', 'creator'],
        default: 'personal',
    },
    // Pinned highlights
    pinnedHighlightIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'highlights',
    }],
    // Statistics
    statistics: {
        totalLikes: { type: Number, default: 0 },
        totalComments: { type: Number, default: 0 },
        totalShares: { type: Number, default: 0 },
    },
    // Timestamps
}, { timestamps: true });

// Indexes
// profileSchema.index({ user: 1 }, { unique: true });
profileSchema.index({ isPrivate: 1 });

const profileModel = mongoose.model('profiles', profileSchema);

module.exports = profileModel;