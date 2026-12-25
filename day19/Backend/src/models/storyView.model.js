const mongoose = require('mongoose');

const storyViewSchema = new mongoose.Schema({
    story: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'stories',
        required: true,
    },
    viewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: true,
    },
}, { timestamps: true });

storyViewSchema.index({ story: 1, viewer: 1 }, { unique: true });

module.exports = mongoose.model('storyViews', storyViewSchema);
