const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "posts",
        required: [true, "post id is required for creating a like"]
    },
    user: {
        ref: "users",
        type: mongoose.Schema.Types.ObjectId,
        required: [true, "user id is required for creating a like"]
    }
}, { timestamps: true })

likeSchema.index({ post: 1, user: 1 }, { unique: true }) // isse ye hoga ki ek user ek post ko sirf ek baar hi like kr payega.

const likeModel = mongoose.model("likes", likeSchema)

module.exports = likeModel;

// likeModel me hmne post ko ObjectId type banaya hai aur uska reference postModel ke posts collection se diya hai. iska matlab ye hai ki likeModel me jo post ka data hoga wo postModel ke posts collection ke data se linked hoga.