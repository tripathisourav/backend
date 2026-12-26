const mongoose = require('mongoose')

const collectionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Collection name is required'],
        trim: true,
        maxlength: [100, 'Collection name must be at most 100 characters'],
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description must be at most 500 characters'],
    },
    // Owner of the collection
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'User is required'],
    },
    // Posts saved in this collection
    postIds: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'posts',
        },
    ],
    // Privacy setting - public or private
    isPrivate: {
        type: Boolean,
        default: false,
    },
    // Timestamps
}, { timestamps: true })

// Indexes
collectionSchema.index({ user: 1, isPrivate: 1, createdAt: -1 })
collectionSchema.index({ name: 1, user: 1 }, { unique: true })

// Static method to get collections for a user
collectionSchema.statics.getCollections = async function(userId, { limit = 10, cursor, onlyPrivate } = {}) {
    const query = { user: userId }

    if (onlyPrivate) {
        query.isPrivate = true
    }

    if (cursor) {
        const { createdAt, _id } = cursor
        query.$and = [
            ...(query.$and || []),
            { $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }] },
        ]
    }

    const collections = await this.find(query)
        .sort({ createdAt: -1 })
        .limit(limit + 1)
        .lean()

    const hasMore = collections.length > limit
    const data = hasMore ? collections.slice(0, limit) : collections

    const lastCollection = data[data.length - 1]

    return {
        collections: data.map(c => ({
            ...c,
            postCount: c.postIds ? c.postIds.length : 0,
        })),
        nextCursor: hasMore && lastCollection ? { createdAt: lastCollection.createdAt, _id: lastCollection._id } : null,
    }
}

// Static method to get a collection by ID with post details
collectionSchema.statics.getCollectionById = async function(collectionId) {
    const collection = await this.findById(collectionId)
        .populate('user', 'username profileImage')
            .populate({
                path: 'postIds',
                select: 'caption media imgUrl createdAt likesCount commentsCount user type',
                populate: { path: 'user', select: 'username avatar isPrivate' },
            })
        .lean()

    if (!collection) {
        return null
    }

    return {
        ...collection,
        postCount: collection.postIds ? collection.postIds.length : 0,
    }
}

const collectionModel = mongoose.model('collections', collectionSchema)

module.exports = collectionModel