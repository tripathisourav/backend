const reelModel = require('../models/reel.model')
const postModel = require('../models/post.model')
const likeModel = require('../models/like.model')
const reelLikeModel = require('../models/reel.like.model')
const userModel = require('../models/user.model')
const { ApiError } = require('../common/ApiError')
const { asyncHandler } = require('../common/asyncHandler')
const { sendSuccess } = require('../common/response')

/**
 * Get reels feed for a user
 */
const getReelsFeed = asyncHandler(async (req, res) => {
    const { userId } = req.params
    const { limit = 10, cursor } = req.validated.query

    const query = { user: userId }

    if (cursor) {
        const { createdAt, _id } = cursor
        query.$and = [
            ...(query.$and || []),
            { $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }] },
        ]
    }

    const reels = await reelModel.find(query)
        .sort({ createdAt: -1 })
        .limit(limit + 1)
        .lean()

    const hasMore = reels.length > limit
    const data = hasMore ? reels.slice(0, limit) : reels

    const lastReel = data[data.length - 1]

    // Increment view count for each reel
    for (const reel of data) {
        await reelModel.findByIdAndUpdate(reel._id, { $inc: { viewsCount: 1 } })
    }

    const lastReelCursor = hasMore && lastReel ? { createdAt: lastReel.createdAt, _id: lastReel._id } : null

    sendSuccess(res, {
        reels: data.map(reel => ({
            ...reel,
            liked: false, // Will be set by frontend based on like model
        })),
        nextCursor: lastReelCursor,
        hasMore,
    })
})

/**
 * Like a reel
 */
const likeReel = asyncHandler(async (req, res) => {
    const { reelId } = req.params
    const userId = req.user.id

    const reel = await reelModel.findById(reelId)
    if (!reel) {
        throw ApiError.notFound('Reel not found')
    }

    // Check if user already liked this reel
    const existingLike = await reelLikeModel.findOne({ user: userId, reel: reelId })
    if (existingLike) {
        // Already liked - unlike it
        await reelLikeModel.findByIdAndDelete(existingLike._id)
        reel.likesCount = Math.max(0, reel.likesCount - 1)
        sendSuccess(res, { reel, liked: false })
    } else {
        // Like it
        await reelLikeModel.create({ user: userId, reel: reelId })
        reel.likesCount += 1
        await reel.save()
        sendSuccess(res, { reel, liked: true })
    }
})

/**
 * unlike a reel
 */
const unlikeReel = asyncHandler(async (req, res) => {
    const { reelId } = req.params
    const userId = req.user.id

    const reel = await reelModel.findById(reelId)
    if (!reel) {
        throw ApiError.notFound('Reel not found')
    }

    // Unlike it - remove the like record
    await reelLikeModel.findOneAndDelete({ user: userId, reel: reelId })
    reel.likesCount = Math.max(0, reel.likesCount - 1)
    await reel.save()

    sendSuccess(res, { reel })
})

/**
 * Get a single reel by ID
 */
const getReelById = asyncHandler(async (req, res) => {
    const { reelId } = req.params

    const reel = await reelModel.findById(reelId)
    if (!reel) {
        throw ApiError.notFound('Reel not found')
    }

    sendSuccess(res, { reel })
})

module.exports = {
    getReelsFeed,
    likeReel,
    unlikeReel,
    getReelById,
}