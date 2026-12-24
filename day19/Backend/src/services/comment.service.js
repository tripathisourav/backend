const commentModel = require('../models/comment.model');
const postModel = require('../models/post.model');
const likeModel = require('../models/like.model');
const userModel = require('../models/user.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { toFile } = require('@imagekit/nodejs');

/**
 * Create a new comment on a post
 */
const createComment = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const { content } = req.validated.body;
    const userId = req.user.id;

    // Validate post exists
    const post = await postModel.findById(postId);
    if (!post) {
        throw ApiError.notFound('Post not found');
    }

    // Create comment
    const comment = await commentModel.create({
        post: postId,
        user: userId,
        content,
    });

    // Populate user data
    await comment.populate('user', 'username profileImage');

    // Increment post comments count
    await postModel.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } });

    sendSuccess(res, { comment }, 201);
});

/**
 * Get comments for a post with pagination and parent filtering
 */
const getComments = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const { limit = 10, cursor, onlyRepliesTo } = req.validated.query;

    const { comments, nextCursor } = await commentModel.getComments(postId, {
        limit,
        cursor,
    });

    // If onlyRepliesTo is specified, filter to only replies to a specific comment
    let data = comments;
    if (onlyRepliesTo) {
        data = comments.filter((c) => c.parent && c.parent.toString() === onlyRepliesTo);
    }

    sendSuccess(res, {
        comments: data,
        nextCursor,
        postId,
        onlyRepliesTo,
    });
});

/**
 * Toggle like on a comment (optimistic update support)
 */
const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const userId = req.user.id;

    const comment = await commentModel.findById(commentId);
    if (!comment) {
        throw ApiError.notFound('Comment not found');
    }

    if (comment.isDeleted) {
        throw ApiError.badRequest('Cannot like deleted comment');
    }

    // Unlike if we track who liked (simplified: just increment)
    comment.likesCount += 1;
    await comment.save();

    // Populate user for response
    await comment.populate('user', 'username profileImage');

    sendSuccess(res, { comment });
});

/**
 * Pin/unpin a comment (owner only, top-level only)
 */
const pinComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const userId = req.user.id;

    const comment = await commentModel.findById(commentId);
    if (!comment) {
        throw ApiError.notFound('Comment not found');
    }

    // Owner can pin their own top-level comment
    if (comment.user.toString() !== userId) {
        throw ApiError.forbidden('Only comment owner can pin this comment');
    }

    // Can only pin top-level comments (no parent)
    if (comment.parent) {
        throw ApiError.badRequest('Only top-level comments can be pinned');
    }

    comment.isPinned = !comment.isPinned;
    await comment.save();

    await comment.populate('user', 'username profileImage');

    sendSuccess(res, { comment });
});

/**
 * Soft delete a comment (owner only)
 */
const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const userId = req.user.id;

    const comment = await commentModel.findById(commentId);
    if (!comment) {
        throw ApiError.notFound('Comment not found');
    }

    // Owner can delete their comment
    if (comment.user.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to delete this comment');
    }

    comment.isDeleted = true;
    comment.content = '[deleted]';
    await comment.save();

    // Decrement post comments count
    await postModel.findById(comment.post).findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } });

    sendSuccess(res, { comment });
});

/**
 * Get reply to a specific comment (one level)
 */
const getCommentReplies = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    const replies = await commentModel.find({ parent: commentId, isDeleted: false })
        .populate('user', 'username profileImage')
        .sort({ createdAt: 1 })
        .lean();

    sendSuccess(res, { replies });
});

module.exports = {
    createComment,
    getComments,
    toggleCommentLike,
    pinComment,
    deleteComment,
    getCommentReplies,
};