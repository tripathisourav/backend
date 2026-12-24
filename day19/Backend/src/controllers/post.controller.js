const postModel = require('../models/post.model');
const likeModel = require('../models/like.model');
const followModel = require('../models/follow.model');
const { toFile } = require('@imagekit/nodejs');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { getImageKit } = require('../config/imagekit');
const { listPostsPage, PUBLIC_USER_FIELDS } = require('../services/post.service');
const { encodeCursor, decodeCursor } = require('../utils/cursor');
const mongoose = require('mongoose');

// POST /api/post/like/:postId -> idempotent like with optimistic update support
const likePostController = asyncHandler(async (req, res) => {
    const { postId } = req.validated.params;
    const userId = req.user.id;

    const post = await postModel.findById(postId).select('_id likesCount').lean();

    if (!post) {
        throw ApiError.notFound('Post not found');
    }

    // Pehle se liked hai to bhi same response (optimistic UI ke retries safe rehte hain)
    const existingLike = await likeModel.findOne({ post: postId, user: userId }).select('_id').lean();

    if (existingLike) {
        // Already liked - return current state
        return sendSuccess(res, { liked: true, likesCount: post.likesCount });
    }

    // Use session for transaction-like behavior
    const session = await postModel.startSession();
    session.startTransaction();

    try {
        // Create like
        const like = await likeModel.create(
            [{ post: postId, user: userId }],
            { session }
        );

        // Atomic like count increment using $inc
        const updatedPost = await postModel.findByIdAndUpdate(
            postId,
            { $inc: { likesCount: 1 } },
            { new: true, session }
        );

        // Commit transaction
        await session.commitTransaction();
        session.endSession();

        sendSuccess(res, { liked: true, likesCount: updatedPost.likesCount }, 201);

    } catch (err) {
        // Abort transaction on error
        await session.abortTransaction();
        session.endSession();

        // Unique index race: do requests ek sath aayein to dusra 11000 dega - wo bhi success maano
        if (err?.code === 11000) {
            // Another request created the like simultaneously - just return success
            const like = await likeModel.findOne({ post: postId, user: userId }).select('likesCount').lean();
            const postLikeCount = await postModel.findById(postId).select('likesCount').lean();
            return sendSuccess(res, { liked: true, likesCount: postLikeCount?.likesCount || 0 });
        }
        throw err;
    }
});

// POST /api/post/unlike/:postId -> idempotent unlike with optimistic update support
const unlikePostController = asyncHandler(async (req, res) => {
    const { postId } = req.validated.params;
    const userId = req.user.id;

    const post = await postModel.findById(postId).select('_id likesCount').lean();

    if (!post) {
        throw ApiError.notFound('Post not found');
    }

    // Unlike post
    const result = await likeModel.findOneAndDelete({ post: postId, user: userId });

    // Atomic like count decrement using $inc
    const updatedPost = await postModel.findByIdAndUpdate(
        postId,
        { $inc: { likesCount: -1 } },
        { new: true }
    );

    sendSuccess(res, { liked: !result || result.deletedCount === 0, likesCount: updatedPost.likesCount });
});

// GET /api/post -> logged in user ki apni posts (cursor paginated)
const getPostController = asyncHandler(async (req, res) => {
    const { limit, cursor } = req.validated.query;

    const { posts, nextCursor } = await listPostsPage({
        filter: { user: req.user.id },
        viewerId: req.user.id,
        limit,
        cursor,
    });

    sendSuccess(res, { posts }, 200, { nextCursor });
});

// GET /api/post/details/:postId -> sirf owner apni post details dekh sakta hai
const getPostDetailsController = asyncHandler(async (req, res) => {
    const { postId } = req.validated.params;

    const post = await postModel.findById(postId).populate('user', PUBLIC_USER_FIELDS).lean();

    if (!post) {
        throw ApiError.notFound('Post not found');
    }

    // IDOR check: dusre user ki post par 403
    if (String(post.user?._id ?? post.user) !== String(req.user.id)) {
        throw ApiError.forbidden('You cannot view this post');
    }

    // Like status check
    const isLiked = await likeModel.exists({ post: postId, user: req.user.id });
    post.isLiked = Boolean(isLiked);

    sendSuccess(res, { post });
});

// GET /api/post/feed -> apni + accepted following ki posts, cursor paginated
const getFeedController = asyncHandler(async (req, res) => {
    const viewerId = req.user.id;
    const { limit, cursor } = req.validated.query;

    // Feed pehle sabki posts deta tha; ab sirf apni + jinhe accepted follow kiya hai.
    // (Privacy/block ka shared service Phase 3 me isi jagah lagega.)
    const followingDocs = await followModel
        .find({ follower: viewerId, status: 'accepted' })
        .select('following')
        .lean();

    const authorIds = [viewerId, ...followingDocs.map((follow) => follow.following)];

    const { posts, nextCursor } = await listPostsPage({
        filter: { user: { $in: authorIds } },
        viewerId,
        limit,
        cursor,
    });

    sendSuccess(res, { posts }, 200, { nextCursor });
});

module.exports = {
    createPostController,
    getPostController,
    getPostDetailsController,
    likePostController,
    unlikePostController,
    getFeedController,
};