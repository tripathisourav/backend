const express = require('express');
const router = express.Router();
const { identifyUser } = require('../middlewares/auth.middleware');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const rateLimit = require('express-rate-limit');

// Rate limit: 10 auth requests per 30 seconds per user
const authLimiter = rateLimit({
    windowMs: 30 * 1000,
    max: 10,
    message: { error: 'Too many auth requests, please try again later' },
    standardHeaders: true,
    legacyHeaders: false,
});

// GET /api/media/auth - Get signed ImageKit upload credentials
// Returns short-lived credentials for direct client-to-ImageKit upload
// Credentials are signed with server-only private key; private key never exposed to client
// Credentials expire in 10 minutes; rate-limited to 10 requests per 30s per user
router.get('/auth', identifyUser, authLimiter, asyncHandler(async (req, res) => {
    const imageKit = require('../config/imagekit').getImageKit();
    const userId = req.user.id;

    // Generate short-lived credentials (expire in 10 minutes)
    const expireTime = Math.floor(Date.now() / 1000) + 600;

    // Sign request using ImageKit SDK (private key stays on server)
    // This generates an HMAC signature that ImageKit validates on the client side
    const signature = imageKit.signRequest({
        expire: expireTime,
        alias: userId, // Optional: restricts uploads to this user's folder
        pathEndsWith: '' // Client sets this to the desired file path suffix
    });

    return sendSuccess(res, {
        publicKey: imageKit.publicKey,
        signature,
        expire: expireTime,
        folder: `specter/${userId}/uploads`,
        mimeTypes: {
            image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
            video: ['video/mp4', 'video/quicktime', 'video/webm']
        },
        maxSize: {
            image: 10 * 1024 * 1024, // 10 MB
            video: 100 * 1024 * 1024 // 100 MB
        },
        maxDuration: {
            video: 90 // seconds
        }
    });
}));

module.exports = router;