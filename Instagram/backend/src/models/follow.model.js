const mongoose = require('mongoose')


const followSchema = new mongoose.Schema({
    follower: {
        type: mongoose.Schema.Types.ObjectId,
        require: [true, 'Follower is required']
    },
    following: {
        type: mongoose.Schema.Types.ObjectId,
        require: [true, 'Followee is required']
    },
    status: {
        type: String,
        default: "pending",
        enum: {
            values: ["pending", "accepted", "rejected"],
            message: "Status can only be pending, accepted or rejected"
        },
    }
}, { timestamps: true })

followSchema.index({follower: 1, following: 1}, {unique: true})

const followModel = new mongoose.model('follows', followSchema)