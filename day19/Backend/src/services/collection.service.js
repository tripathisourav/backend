const collectionModel = require('../models/collection.model')
const postModel = require('../models/post.model')
const { ApiError } = require('../common/ApiError')
const { asyncHandler } = require('../common/asyncHandler')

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
    const { userId } = req.params
    const { limit = 10, cursor, onlyPrivate } = req.validated.query

    const { collections, nextCursor } = await collectionModel.getCollections(userId, {
        limit,
        cursor,
        onlyPrivate,
    })

    sendSuccess(res, { collections, nextCursor })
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

    // Check if user owns the collection or it's public
    if (collection.user.toString() !== userId && collection.isPrivate) {
        throw ApiError.forbidden('Not authorized to add posts to this private collection')
    }

    // Check if post is already in the collection
    if (collection.postIds.includes(postId)) {
        throw ApiError.badRequest('Post is already in this collection')
    }

    // Add post to collection
    collection.postIds.push(postId)
    await collection.save()
    await collection.populate('user', 'username profileImage')

    sendSuccess(res, { collection })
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
    collection.postIds = collection.postIds.filter((id) => id.toString() !== postId)
    await collection.save()
    await collection.populate('user', 'username profileImage')

    sendSuccess(res, { collection })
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