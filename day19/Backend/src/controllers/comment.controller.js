const commentService = require('../services/comment.service');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');

/**
 * Create a new comment on a post
 */
const createComment = asyncHandler(async (req, res) => {
    const result = await commentService.createComment(req, res);

    if (!result) {
        throw ApiError.internal('Failed to create comment');
    }

    sendSuccess(res, result, 201);
});

/**
 * Get comments for a post
 */
const getComments = asyncHandler(async (req, res) => {
    const result = await commentService.getComments(req, res);

    if (!result) {
        throw ApiError.internal('Failed to fetch comments');
    }

    sendSuccess(res, result);
});

/**
 * Toggle like on a comment
 */
const toggleCommentLike = asyncHandler(async (req, res) => {
    const result = await commentService.toggleCommentLike(req, res);

    if (!result) {
        throw ApiError.internal('Failed to like comment');
    }

    sendSuccess(res, result);
});

/**
 * Pin/unpin a comment (owner only)
 */
const pinComment = asyncHandler(async (req, res) => {
    const result = await commentService.pinComment(req, res);

    if (!result) {
        throw ApiError.internal('Failed to pin comment');
    }

    sendSuccess(res, result);
});

/**
 * Soft delete a comment (owner only)
 */
const deleteComment = asyncHandler(async (req, res) => {
    const result = await commentService.deleteComment(req, res);

    if (!result) {
        throw ApiError.internal('Failed to delete comment');
    }

    sendSuccess(res, result);
});

/**
 * Get replies to a comment
 */
const getCommentReplies = asyncHandler(async (req, res) => {
    const result = await commentService.getCommentReplies(req, res);

    if (!result) {
        throw ApiError.internal('Failed to fetch replies');
    }

    sendSuccess(res, result);
});

module.exports = {
    createComment,
    getComments,
    toggleCommentLike,
    pinComment,
    deleteComment,
    getCommentReplies,
};