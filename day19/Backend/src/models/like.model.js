const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema({
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "posts",
        required: [true, "post id is required for creating a like"] 
    },
    user: {
        // Pehle ye String tha (username/hex id) - ab proper ObjectId ref hai taki
        // populate/aggregation/joins ho sakein. Purane docs migration script convert karta hai.
        type: mongoose.Schema.Types.ObjectId,
        ref: "instaUsers",
        required: [true, "user id is required for creating a like"]
    }
}, { timestamps: true })


likeSchema.index({ post: 1, user: 1 }, { unique: true }) // isse ye hoga ki ek user ek post ko sirf ek baar hi like kr payega.

const likeModel = mongoose.model("likes", likeSchema)

module.exports = likeModel