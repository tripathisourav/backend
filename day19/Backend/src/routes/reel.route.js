const express = require('express')
const router = express.Router()
const {
    getReelsFeed,
    likeReel,
    unlikeReel,
    getReelById,
} = require('../services/reel.service.js')
const { validate } = require('../middlewares/validate.middleware.js')
const { reelIdParamsSchema } = require('../validations/reel.validation.js')

// Public routes - reels feed and individual reel
router.get('/', getReelsFeed)
router.get('/:reelId', getReelById)
router.post('/:reelId/like', validate(reelIdParamsSchema), likeReel)
router.post('/:reelId/unlike', validate(reelIdParamsSchema), unlikeReel)

module.exports = router