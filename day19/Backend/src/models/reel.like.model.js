const mongoose = require('mongoose')

const likeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'User is required'],
    },
    // Reel that was liked
    reel: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'reels',
        required: [true, 'Reel is required'],
    },
    // Creation timestamp
}, { timestamps: true })

// Unique index - a user can only like a reel once
likeSchema.index({ user: 1, reel: 1 }, { unique: true })

const reelLikeModel = mongoose.model('reelLikes', likeSchema)

module.exports = reelLikeModel