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
const { paginationQuerySchema } = require('../validations/post.validation.js')
const { identifyUser } = require('../middlewares/auth.middleware.js')

router.get('/', identifyUser, validate({ query: paginationQuerySchema }), getReelsFeed)
router.get('/:reelId', identifyUser, validate({ params: reelIdParamsSchema }), getReelById)
router.post('/:reelId/like', identifyUser, validate({ params: reelIdParamsSchema }), likeReel)
router.post('/:reelId/unlike', identifyUser, validate({ params: reelIdParamsSchema }), unlikeReel)

module.exports = router