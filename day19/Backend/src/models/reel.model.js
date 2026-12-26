const mongoose = require('mongoose')

const reelSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'User is required'],
    },
    // Video file URL from ImageKit
    videoUrl: {
        type: String,
        required: [true, 'Video URL is required'],
    },
    // Video thumbnail/poster URL
    thumbnailUrl: {
        type: String,
        default: '',
    },
    // Video title/description
    caption: {
        type: String,
        trim: true,
        maxlength: [2200, 'Reel caption must be at most 2200 characters'],
    },
    // Total views count
    viewsCount: {
        type: Number,
        default: 0,
    },
    // Total likes count
    likesCount: {
        type: Number,
        default: 0,
    },
    // Whether video is muted
    isMuted: {
        type: Boolean,
        default: false,
    },
    // Duration of the video in seconds
    duration: {
        type: Number,
        default: 30,
    },
    // Whether the viewer has watched the full reel
    isCompleted: {
        type: Boolean,
        default: false,
    },
    // Creation timestamp
}, { timestamps: true })

// Indexes
reelSchema.index({ user: 1, createdAt: -1 })
reelSchema.index({ likesCount: -1 })

const reelModel = mongoose.model('reels', reelSchema)

module.exports = reelModel