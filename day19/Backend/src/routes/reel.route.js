const express = require('express')
const multer = require('multer')
const reelModel = require('../models/reel.model')
const router = express.Router()
const {
    getReelsFeed,
    likeReel,
    unlikeReel,
    getReelById,
} = require('../services/reel.service.js')
const { validate } = require('../middlewares/validate.middleware.js')
const { reelIdParamsSchema } = require('../validations/reel.validation.js')
const { paginationQuerySchema } = require('../validations/post.validation.js')
const { identifyUser } = require('../middlewares/auth.middleware.js')
const { ApiError } = require('../common/ApiError')
const { asyncHandler } = require('../common/asyncHandler')
const { sendSuccess } = require('../common/response')
const { toFile } = require('@imagekit/nodejs')
const { getImageKit } = require('../config/imagekit')
const { verifyUploadedFile } = require('../services/media.service')

// Video limits per spec: max 100 MB, MP4/MOV/WebM only
const MAX_VIDEO_SIZE_BYTES = 100 * 1024 * 1024
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm']

// memoryStorage: seedha ImageKit par upload
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_VIDEO_SIZE_BYTES, files: 1 },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_VIDEO_TYPES.includes(file.mimetype)) {
            return cb(ApiError.badRequest('Only MP4, MOV, and WebM videos are allowed for reels', { video: 'Unsupported video type' }))
        }
        cb(null, true)
    },
})

/**
 * POST /api/reels [protected]
 * @description Create a new reel with video upload
 * Supports two flows:
 * 1. Server-mediated multer upload (existing) - video via req.file
 * 2. Direct client-to-ImageKit upload (new) - client uploads using signed credentials from GET /api/media/auth
 * @access Private
 */
const createReelController = asyncHandler(async (req, res) => {
    const imageKit = getImageKit()
    const userId = req.user.id

    // Determine upload flow:
    // Flow A: Server-mediated multer upload - req.file available
    // Flow B: Direct client-to-ImageKit upload - req.body contains fileId from client upload

    if (req.file) {
        // ---- Flow A: Server-mediated multer upload (existing behavior) ----
        if (!req.file) {
            throw ApiError.badRequest('A video file is required to create a reel', { video: 'Choose a video to upload' })
        }

        try {
            const uploadResult = await imageKit.files.upload({
                file: await toFile(req.file.buffer, req.file.originalname || 'reel-video'),
                fileName: `${Date.now()}-${req.user.id}-reel`,
                folder: `specter/${userId}/reels`,
            })

            const [reel] = await reelModel.create([{
                user: userId,
                videoUrl: uploadResult.url,
                thumbnailUrl: uploadResult.thumbnailUrl || '',
                caption: caption || '',
                duration: duration || 30,
            }])

            return sendSuccess(res, { reel }, 201)
        } catch (error) {
            throw ApiError.badGateway('Could not upload the video, please try again')
        }
    }
    else if (req.body && req.body.fileId) {
        // ---- Flow B: Direct client-to-ImageKit upload (new) ----
        // Client uploaded file directly using signed credentials from GET /api/media/auth
        // Server verifies the already-uploaded file, then creates reel record
        const { fileId } = req.body;

        try {
            // Verify the uploaded file meets all requirements
            const verifiedFile = await verifyUploadedFile(fileId, userId, 'reels');

            const [reel] = await reelModel.create([{
                user: userId,
                videoUrl: verifiedFile.url,
                thumbnailUrl: verifiedFile.thumbnailUrl || '',
                caption: req.validated.body.caption || '',
                duration: req.validated.body.duration || verifiedFile.duration || 30,
            }])

            return sendSuccess(res, { reel }, 201)
        } catch (error) {
            // verifyUploadedFile already deletes the invalid file from ImageKit on failure
            throw error;
        }
    }
    else {
        throw ApiError.badRequest('A video file is required to create a reel', { video: 'Choose a video to upload or provide a valid fileId from direct upload' })
    }
})

router.get('/', identifyUser, asyncHandler(async (req, res) => {
    const reels = await getReelsFeed(req, res)
})),

router.post('/', identifyUser, createReelController),

router.get('/media/auth', identifyUser, asyncHandler(async (req, res) => {
    const imageKit = getImageKit();
    const userId = req.user.id;

    // Generate short-lived credentials (expire in 10 minutes)
    const expireTime = Math.floor(Date.now() / 1000) + 600;

    // Sign request using ImageKit SDK (private key stays on server)
    const signature = imageKit.signRequest({
        expire: expireTime,
        alias: userId,
        pathEndsWith: '',
    });

    return sendSuccess(res, {
        publicKey: imageKit.publicKey,
        signature,
        expire: expireTime,
        folder: `specter/${userId}/reels`,
        mimeTypes: ['video/mp4', 'video/quicktime', 'video/webm'],
        maxSize: 100 * 1024 * 1024,
        maxDuration: 90,
    });
}));

module.exports = router

/**
 * POST /api/reels/:reelId/complete - Mark a reel as fully watched
 * @access Private
 */
router.post('/:reelId/complete', identifyUser, asyncHandler(async (req, res) => {
    const { reelId } = req.params;
    const isCompleted = await reelService.markReelCompleted(reelId, req.user.id);
    return sendSuccess(res, { completed: isCompleted });
}));