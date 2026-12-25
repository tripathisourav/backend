const commentModel = require('../models/comment.model')
const commentLikeModel = require('../models/comment.like.model')
const postModel = require('../models/post.model')
const followModel = require('../models/follow.model')
const { ApiError } = require('../common/ApiError')
const { asyncHandler } = require('../common/asyncHandler')
const { sendSuccess } = require('../common/response')
const { decodeCursor, encodeCursor } = require('../utils/cursor')
const { hasBlockBetween } = require('./privacy.service')

async function findReadablePost(postId, viewerId) {
    const post = await postModel.findById(postId).populate('user', 'isPrivate')
    if (!post) throw ApiError.notFound('Post not found')

    const ownerId = String(post.user?._id ?? post.user)
    if (ownerId !== String(viewerId) && await hasBlockBetween(ownerId, viewerId)) {
        throw ApiError.notFound('Post not found')
    }

    if (
        ownerId !== String(viewerId) &&
        post.user?.isPrivate &&
        !(await followModel.exists({ follower: viewerId, following: ownerId, status: 'accepted' }))
    ) {
        throw ApiError.notFound('Post not found')
    }

    return post
}

async function findComment(commentId, viewerId) {
    const comment = await commentModel.findById(commentId)
    if (!comment) throw ApiError.notFound('Comment not found')
    await findReadablePost(comment.post, viewerId)
    return comment
}

const createComment = asyncHandler(async (req, res) => {
    const { postId } = req.params
    const { content } = req.validated.body
    const userId = req.user.id
    await findReadablePost(postId, userId)

    const comment = await commentModel.create({
        post: postId,
        user: userId,
        content,
    })
    await postModel.updateOne({ _id: postId }, { $inc: { commentsCount: 1 } })
    await comment.populate('user', 'username avatar')
    return sendSuccess(res, { comment }, 201)
})

const getComments = asyncHandler(async (req, res) => {
    const { postId } = req.params
    await findReadablePost(postId, req.user.id)
    const { limit, cursor, onlyRepliesTo } = req.validated.query
    const result = await commentModel.getComments(postId, {
        limit,
        cursor: cursor ? decodeCursor(cursor) : undefined,
    })
    let comments = result.comments
    if (onlyRepliesTo) {
        comments = comments.filter((comment) => String(comment.parent) === onlyRepliesTo)
    }

    const likedComments = comments.length
        ? await commentLikeModel.find({
            user: req.user.id,
            comment: { $in: comments.map((comment) => comment._id) },
        }).select('comment').lean()
        : []
    const likedIds = new Set(likedComments.map((like) => String(like.comment)))

    return sendSuccess(res, {
        comments: comments.map((comment) => ({ ...comment, isLiked: likedIds.has(String(comment._id)) })),
        postId,
        onlyRepliesTo,
    }, 200, { nextCursor: result.nextCursor ? encodeCursor(result.nextCursor) : null })
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params
    const userId = req.user.id
    const comment = await findComment(commentId, userId)
    if (comment.isDeleted) throw ApiError.badRequest('Cannot like deleted comment')

    const existing = await commentLikeModel.findOne({ comment: commentId, user: userId }).select('_id').lean()
    if (existing) {
        await commentLikeModel.deleteOne({ _id: existing._id })
        await commentModel.updateOne({ _id: commentId, likesCount: { $gt: 0 } }, { $inc: { likesCount: -1 } })
    } else {
        try {
            await commentLikeModel.create({ comment: commentId, user: userId })
            await commentModel.updateOne({ _id: commentId }, { $inc: { likesCount: 1 } })
        } catch (error) {
            if (error?.code !== 11000) throw error
        }
    }

    const updatedComment = await commentModel.findById(commentId).select('likesCount').lean()
    const isLiked = await commentLikeModel.exists({ comment: commentId, user: userId })
    return sendSuccess(res, { commentId, likesCount: updatedComment.likesCount, isLiked: Boolean(isLiked) })
})

const pinComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params
    const comment = await findComment(commentId, req.user.id)
    if (String(comment.user) !== req.user.id) {
        throw ApiError.forbidden('Only the comment author can pin it')
    }
    if (comment.parent) throw ApiError.badRequest('Only top-level comments can be pinned')
    comment.isPinned = !comment.isPinned
    await comment.save()
    return sendSuccess(res, { comment })
})

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params
    const comment = await findComment(commentId, req.user.id)
    if (String(comment.user) !== req.user.id) {
        throw ApiError.forbidden('Only the comment author can delete it')
    }
    if (comment.isDeleted) return sendSuccess(res, { comment })

    comment.isDeleted = true
    comment.content = '[deleted]'
    await comment.save()
    await postModel.updateOne(
        { _id: comment.post, commentsCount: { $gt: 0 } },
        { $inc: { commentsCount: -1 } },
    )
    return sendSuccess(res, { comment })
})

const getCommentReplies = asyncHandler(async (req, res) => {
    const { commentId } = req.params
    const parent = await findComment(commentId, req.user.id)
    if (parent.isDeleted) throw ApiError.notFound('Comment not found')
    const replies = await commentModel.find({ parent: commentId, isDeleted: false })
        .populate('user', 'username avatar')
        .sort({ createdAt: 1, _id: 1 })
        .lean()
    return sendSuccess(res, { replies })
})

module.exports = {
    createComment,
    getComments,
    toggleCommentLike,
    pinComment,
    deleteComment,
    getCommentReplies,
}
