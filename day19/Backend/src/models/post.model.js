const mongoose = require('mongoose')

const postSchema = new mongoose.Schema({
    caption: {
        type: String,
        default: "",
        maxlength: [2200, "caption must be at most 2200 characters"]
    },
    imgUrl: {
        type: String,
        // relaxed: now media[] supports 1-10 items; legacy records still work
        required: false
    },
    // New media array: supports 1-10 media items with full metadata (spec requirement)
    media: [{
        kind: {
            type: String,
            enum: ['image', 'carousel', 'reel'],
            default: 'image'
        },
        url: {
            type: String,
            required: true
        },
        fileId: String,
        width: Number,
        height: Number,
        duration: Number, // seconds (for video)
        thumbnailUrl: String,
        alt: String,
        // ImageKit transformations info
        transformation: String
    }],
    // Type of post: image, carousel, or reel
    type: {
        type: String,
        enum: ['image', 'carousel', 'reel'],
        default: 'image'
    },
    user: {
        ref: "instaUsers", // refrence from users collection to get the id of the user who created post
        type: mongoose.Schema.Types.ObjectId,
        required: [true, "user id is required for creating an post"]
    },
    // Counters updated via $inc only when the edge write actually happens
    commentsCount: {
        type: Number,
        default: 0
    },
    likesCount: {
        type: Number,
        default: 0,
        min: 0,
    }
}, { timestamps: true }) // pehle posts me createdAt/updatedAt nahi the, isliye pagination/sort possible nahi tha

// NOTA: purane documents me timestamps nahi hain - scripts/migrate-phase0.js unhe _id se backfill karta hai.

// feed/author queries: author ke posts newest first
postSchema.index({ user: 1, createdAt: -1, _id: -1 })

// global cursor pagination (createdAt + _id ka sort)
postSchema.index({ createdAt: -1, _id: -1 })

const postModel = mongoose.model('posts', postSchema)


module.exports = postModel;