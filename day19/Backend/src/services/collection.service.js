const collectionModel = require('../models/collection.model')
const { ApiError } = require('../common/ApiError')
const { asyncHandler } = require('../common/asyncHandler')
const { sendSuccess } = require('../common/response')
const { decodeCursor, encodeCursor } = require('../utils/cursor')
const followModel = require('../models/follow.model')
const { getBlockedUserIds } = require('./privacy.service')
const { ensurePostReadable } = require('./post.service')

/**
 * Create a new collection
 */
const createCollection = asyncHandler(async (req, res) => {
    const { name, description } = req.validated.body
    const userId = req.user.id

    // Check if collection name already exists for this user
    const existingCollection = await collectionModel.findOne({ name, user: userId })
    if (existingCollection) {
        throw ApiError.badRequest('A collection with this name already exists')
    }

    // Create collection
    const collection = await collectionModel.create({
        name,
        description,
        user: userId,
    })

    await collection.populate('user', 'username profileImage')

    sendSuccess(res, { collection }, 201)
})

/**
 * Get all collections for a user
 */
const getCollections = asyncHandler(async (req, res) => {
    const userId = req.user.id
    const { limit, cursor } = req.validated.query

    const { collections, nextCursor } = await collectionModel.getCollections(userId, {
        limit,
        cursor: cursor ? decodeCursor(cursor) : undefined,
    })

    sendSuccess(res, { collections }, 200, { nextCursor: nextCursor ? encodeCursor(nextCursor) : null })
})

/**
 * Get a single collection by ID
 */
const getCollectionById = asyncHandler(async (req, res) => {
    const { collectionId } = req.params

    const collection = await collectionModel.getCollectionById(collectionId)
    if (!collection) {
        throw ApiError.notFound('Collection not found')
    }

    if (String(collection.user?._id ?? collection.user) !== req.user.id) {
        throw ApiError.forbidden('You cannot view this collection')
    }

    const [blockedIds, acceptedFollows] = await Promise.all([
        getBlockedUserIds(req.user.id),
        followModel.find({ follower: req.user.id, status: 'accepted' }).select('following').lean(),
    ])
    const blockedSet = new Set(blockedIds.map(String))
    const followedSet = new Set(acceptedFollows.map((follow) => String(follow.following)))
    collection.postIds = (collection.postIds || [])
        .filter((post) => {
            if (!post || !post.user) return false
            const authorId = String(post.user?._id ?? post.user)
            if (authorId === req.user.id) return true
            if (blockedSet.has(authorId)) return false
            return post.user?.isPrivate !== true || followedSet.has(authorId)
        })
        .map((post) => ({
            ...post,
            user: post.user ? {
                _id: post.user._id,
                username: post.user.username,
                avatar: post.user.avatar,
            } : post.user,
        }))
    collection.postCount = collection.postIds.length

    sendSuccess(res, { collection })
})

/**
 * Add a post to a collection
 */
const addPostToCollection = asyncHandler(async (req, res) => {
    const { collectionId } = req.params
    const { postId } = req.validated.body
    const userId = req.user.id

    // Check collection exists and user owns it (or is allowed to add)
    const collection = await collectionModel.findById(collectionId)
    if (!collection) {
        throw ApiError.notFound('Collection not found')
    }

    if (collection.user.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to add posts to this collection')
    }

    await ensurePostReadable(postId, userId)

    await collectionModel.updateOne(
        { _id: collectionId, user: userId },
        { $addToSet: { postIds: postId } }
    )
    const updatedCollection = await collectionModel.findById(collectionId)

    sendSuccess(res, { collection: updatedCollection })
})

/**
 * Remove a post from a collection
 */
const removePostFromCollection = asyncHandler(async (req, res) => {
    const { collectionId } = req.params
    const { postId } = req.validated.body
    const userId = req.user.id

    // Check collection exists and user owns it
    const collection = await collectionModel.findById(collectionId)
    if (!collection) {
        throw ApiError.notFound('Collection not found')
    }

    // Check if user owns the collection
    if (collection.user.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to remove posts from this collection')
    }

    // Remove post from collection
    await collectionModel.updateOne(
        { _id: collectionId, user: userId },
        { $pull: { postIds: postId } }
    )
    const updatedCollection = await collectionModel.findById(collectionId)

    sendSuccess(res, { collection: updatedCollection })
})

/**
 * Delete a collection
 */
const deleteCollection = asyncHandler(async (req, res) => {
    const { collectionId } = req.params
    const userId = req.user.id

    // Check collection exists and user owns it
    const collection = await collectionModel.findById(collectionId)
    if (!collection) {
        throw ApiError.notFound('Collection not found')
    }

    // Check if user owns the collection
    if (collection.user.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to delete this collection')
    }

    await collection.deleteOne({ _id: collectionId })

    sendSuccess(res, { message: 'Collection deleted successfully' })
})

module.exports = {
    createCollection,
    getCollections,
    getCollectionById,
    addPostToCollection,
    removePostFromCollection,
    deleteCollection,
}