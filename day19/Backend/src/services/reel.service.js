const mongoose = require('mongoose')
const reelModel = require('../models/reel.model')
const reelLikeModel = require('../models/reel.like.model')
const followModel = require('../models/follow.model')
const { ApiError } = require('../common/ApiError')
const { asyncHandler } = require('../common/asyncHandler')
const { sendSuccess } = require('../common/response')
const { decodeCursor, encodeCursor } = require('../utils/cursor')
const { hasBlockBetween, getBlockedUserIds } = require('./privacy.service')

async function findVisibleReel(reelId, viewerId) {
    const reel = await reelModel.findById(reelId)
        .select('_id user likesCount isCompleted')
        .populate('user', 'isPrivate')
    if (!reel) throw ApiError.notFound('Reel not found')

    const creatorId = String(reel.user?._id ?? reel.user)
    if (creatorId !== String(viewerId) && await hasBlockBetween(creatorId, viewerId)) {
        throw ApiError.notFound('Reel not found')
    }

    if (
        creatorId !== String(viewerId) &&
        reel.user?.isPrivate &&
        !(await followModel.exists({ follower: viewerId, following: creatorId, status: 'accepted' }))
    ) {
        throw ApiError.notFound('Reel not found')
    }
    return reel
}

/**
 * Mark a reel as fully watched/completed by a viewer
 */
async function markReelCompleted(reelId, viewerId) {
    const reel = await findVisibleReel(reelId, viewerId)

    const updated = await reelModel.findByIdAndUpdate(
        reelId,
        { isCompleted: true },
        { new: true, runValidators: true }
    ).select('isCompleted')

    return updated.isCompleted
}

const getReelsFeed = asyncHandler(async (req, res) => {
    const viewerId = req.user.id
    const { limit, cursor } = req.validated.query
    const follows = await followModel
        .find({ follower: viewerId, status: 'accepted' })
        .select('following')
        .lean()
    const authorIds = [viewerId, ...follows.map((follow) => follow.following)]
    const blockedUserIds = await getBlockedUserIds(viewerId)
    const visibleAuthorIds = authorIds.filter(
        (authorId) => !blockedUserIds.some((blockedId) => String(blockedId) === String(authorId))
    )
    const query = { user: { $in: visibleAuthorIds } }

    if (cursor) {
        const decoded = decodeCursor(cursor)
        query.$or = [
            { createdAt: { $lt: decoded.createdAt } },
            { createdAt: decoded.createdAt, _id: { $lt: decoded._id } },
        ]
    }

    const docs = await reelModel.find(query)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .populate('user', 'username avatar')
        .lean()

    const hasMore = docs.length > limit
    const reels = hasMore ? docs.slice(0, limit) : docs
    const lastReel = reels[reels.length - 1]

    if (reels.length) {
        await reelModel.updateMany(
            { _id: { $in: reels.map((reel) => reel._id) } },
            { $inc: { viewsCount: 1 } },
        )

        const likedReels = await reelLikeModel
            .find({ user: viewerId, reel: { $in: reels.map((reel) => reel._id) } })
            .select('reel')
            .lean()
        const likedIds = new Set(likedReels.map((like) => String(like.reel)))
        for (const reel of reels) {
            reel.liked = likedIds.has(String(reel._id))
            reel.viewsCount += 1
        }
    }

    return sendSuccess(res, {
        reels,
        hasMore,
        nextCursor: hasMore && lastReel ? encodeCursor(lastReel) : null,
    })
})

const likeReel = asyncHandler(async (req, res) => {
    const { reelId } = req.validated.params
    const userId = req.user.id
    const reel = await findVisibleReel(reelId, userId)

    const session = await mongoose.startSession()
    let updatedReel
    let createdLike = false
    try {
        await session.withTransaction(async () => {
            const existing = await reelLikeModel.findOne({ user: userId, reel: reelId })
                .select('_id')
                .session(session)
                .lean()

            if (existing) {
                updatedReel = await reelModel.findById(reelId).select('likesCount').session(session).lean()
                return
            }

            await reelLikeModel.create([{ user: userId, reel: reelId }], { session })
            createdLike = true
            updatedReel = await reelModel.findByIdAndUpdate(
                reelId,
                { $inc: { likesCount: 1 } },
                { returnDocument: 'after', session },
            )
        })
    } catch (error) {
        if (error?.code !== 11000) throw error
        updatedReel = await reelModel.findById(reelId).select('likesCount').lean()
    } finally {
        await session.endSession()
    }

    return sendSuccess(res, {
        liked: true,
        likesCount: updatedReel?.likesCount ?? reel.likesCount,
    }, createdLike ? 201 : 200)
})

const unlikeReel = asyncHandler(async (req, res) => {
    const { reelId } = req.validated.params
    const userId = req.user.id
    const reel = await findVisibleReel(reelId, userId)

    const session = await mongoose.startSession()
    let removed = false
    let updatedReel
    try {
        await session.withTransaction(async () => {
            const like = await reelLikeModel.findOneAndDelete(
                { user: userId, reel: reelId },
                { session },
            )
            removed = Boolean(like)
            if (removed) {
                await reelModel.updateOne(
                    { _id: reelId, likesCount: { $gt: 0 } },
                    { $inc: { likesCount: -1 } },
                    { session },
                )
            }
            updatedReel = await reelModel.findById(reelId).select('likesCount').session(session).lean()
        })
    } finally {
        await session.endSession()
    }

    return sendSuccess(res, {
        liked: false,
        likesCount: updatedReel?.likesCount ?? reel.likesCount,
        removed,
    })
})

const getReelById = asyncHandler(async (req, res) => {
    const { reelId } = req.validated.params
    const viewerId = req.user.id
    await findVisibleReel(reelId, viewerId)
    const reel = await reelModel.findById(reelId).populate('user', 'username avatar').lean()

    reel.liked = Boolean(await reelLikeModel.exists({ user: viewerId, reel: reelId }))
    await reelModel.updateOne({ _id: reelId }, { $inc: { viewsCount: 1 } })
    reel.viewsCount += 1
    return sendSuccess(res, { reel })
})

module.exports = {
    getReelsFeed,
    likeReel,
    unlikeReel,
    getReelById,
    markReelCompleted,
}
