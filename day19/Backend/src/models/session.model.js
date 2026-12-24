const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: true,
        index: true,
    },
    // Hashed refresh token (bcrypt) - never store plain token
    refreshTokenHash: {
        type: String,
        required: true,
    },
    // Device/browser info for session management UI
    userAgent: {
        type: String,
        default: '',
    },
    ip: {
        type: String,
        default: '',
    },
    // Last used timestamp for inactive session cleanup
    lastUsedAt: {
        type: Date,
        default: Date.now,
    },
    // Expires at - TTL index will auto-delete
    expiresAt: {
        type: Date,
        required: true,
        index: { expireAfterSeconds: 0 },
    },
}, { timestamps: true });

// Compound index for user + lastUsedAt (for listing sessions)
sessionSchema.index({ user: 1, lastUsedAt: -1 });

const sessionModel = mongoose.model('sessions', sessionSchema);

module.exports = sessionModel;