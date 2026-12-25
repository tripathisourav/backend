const postModel = require('../models/post.model');
const likeModel = require('../models/like.model');
const followModel = require('../models/follow.model');
const { toFile } = require('@imagekit/nodejs');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { getImageKit } = require('../config/imagekit');
const { listPostsPage, listPublicFeedPage, PUBLIC_USER_FIELDS, ensurePostReadable } = require('../services/post.service');
const { encodeCursor, decodeCursor } = require('../utils/cursor');
const mongoose = require('mongoose');
const { logger } = require('../config/logger');

const createPostController = asyncHandler(async (req, res) => {
    if (!req.file) {
        throw ApiError.badRequest('An image is required to create a post', {
            Img: 'Choose an image to upload',
        });
    }

    const imageKit = getImageKit();
    let uploadedFile;

    try {
        uploadedFile = await imageKit.files.upload({
            file: await toFile(req.file.buffer, req.file.originalname || 'post-image'),
            fileName: `${Date.now()}-${req.file.originalname || 'post-image'}`,
            folder: `specter/${req.user.id}/posts`,
        });
    } catch (error) {
        throw ApiError.badGateway('Could not upload the image, please try again');
    }

    try {
        const [post] = await postModel.create([{
            caption: req.validated.body.caption,
            imgUrl: uploadedFile.url,
            user: req.user.id,
        }]);

        return sendSuccess(res, { post }, 201);
    } catch (error) {
        try {
            await imageKit.files.delete(uploadedFile.fileId);
        } catch (cleanupError) {
            logger.error({ err: cleanupError, fileId: uploadedFile.fileId }, 'Failed to remove orphaned post upload');
        }

        throw error;
    }
});

// POST /api/post/like/:postId -> idempotent like with optimistic update support
const likePostController = asyncHandler(async (req, res) => {
    const { postId } = req.validated.params;
    const userId = req.user.id;

    await ensurePostReadable(postId, userId);
    const post = await postModel.findById(postId).select('_id likesCount').lean();

    if (!post) {
        throw ApiError.notFound('Post not found');
    }

    // Pehle se liked hai to bhi same response (optimistic UI ke retries safe rehte hain)
    const session = await mongoose.startSession();
    let updatedPost;
    let createdLike = false;

    try {
        await session.withTransaction(async () => {
            const existingLike = await likeModel.findOne({ post: postId, user: userId })
                .select('_id')
                .session(session)
                .lean();

            if (existingLike) {
                updatedPost = await postModel.findById(postId).select('likesCount').session(session).lean();
                return;
            }

            await likeModel.create([{ post: postId, user: userId }], { session });
            createdLike = true;
            updatedPost = await postModel.findByIdAndUpdate(
                postId,
                { $inc: { likesCount: 1 } },
                { returnDocument: 'after', session }
            );
        });
    } catch (err) {
        if (err?.code === 11000) {
            updatedPost = await postModel.findById(postId).select('likesCount').lean();
        } else {
            throw err;
        }
    } finally {
        await session.endSession();
    }

    return sendSuccess(res, {
        liked: true,
        likesCount: updatedPost?.likesCount ?? post.likesCount,
    }, createdLike ? 201 : 200);
});

// POST /api/post/unlike/:postId -> idempotent unlike with optimistic update support
const unlikePostController = asyncHandler(async (req, res) => {
    const { postId } = req.validated.params;
    const userId = req.user.id;

    await ensurePostReadable(postId, userId);
    const post = await postModel.findById(postId).select('_id likesCount').lean();

    if (!post) {
        throw ApiError.notFound('Post not found');
    }

    const session = await mongoose.startSession();
    let updatedPost = post;
    let removedLike = false;

    try {
        await session.withTransaction(async () => {
            const like = await likeModel.findOneAndDelete(
                { post: postId, user: userId },
                { session }
            );

            if (!like) {
                updatedPost = await postModel.findById(postId).select('likesCount').session(session).lean();
                return;
            }

            removedLike = true;
            updatedPost = await postModel.findByIdAndUpdate(
                postId,
                { $inc: { likesCount: -1 } },
                { returnDocument: 'after', session }
            );
        });
    } finally {
        await session.endSession();
    }

    sendSuccess(res, { liked: false, likesCount: updatedPost.likesCount, removed: removedLike });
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
    const { limit, cursor, mode } = req.validated.query;

    if (mode === 'for-you') {
        const { posts, nextCursor } = await listPublicFeedPage({ viewerId, limit, cursor });
        return sendSuccess(res, { posts }, 200, { nextCursor });
    }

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