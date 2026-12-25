const mongoose = require('mongoose');

const blockSchema = new mongoose.Schema({
    blocker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: true,
    },
    blocked: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: true,
    },
}, { timestamps: true });

blockSchema.index({ blocker: 1, blocked: 1 }, { unique: true });
blockSchema.index({ blocked: 1 });

module.exports = mongoose.model('blocks', blockSchema);
