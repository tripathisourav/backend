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
const { verifyUploadedFile } = require('../services/media.service');

const createPostController = asyncHandler(async (req, res) => {
    const imageKit = getImageKit();
    const userId = req.user.id;

    // Determine upload flow:
    // Flow A: Server-mediated multer upload (existing) - req.file/req.files available
    // Flow B: Direct client-to-ImageKit upload - req.body contains fileId from client upload

    let mediaItems = [];
    let imageKitResults = [];

    if (req.file || req.files) {
        // ---- Flow A: Server-mediated multer upload ----
        // Existing behavior: multer parsed the upload, server uploads to ImageKit
        const singleFile = req.file; // multer single upload case
        const files = req.files ? Object.values(req.files) : []; // multer array upload case

        let uploadedFileBuffers = [];

        // Handle single file backward compatible case
        if (singleFile && !files.length) {
            uploadedFileBuffers = [singleFile];
        }
        // Handle multiple files new model case
        else if (files && files.length > 0) {
            uploadedFileBuffers = files;
        }
        else {
            throw ApiError.badRequest('An image is required to create a post');
        }

        imageKitResults = [];

        for (let i = 0; i < uploadedFileBuffers.length; i++) {
            const uploadedFile = uploadedFileBuffers[i];
            const kind = uploadedFile.mimetype.startsWith('video/') ? 'reel' : 'image';

            try {
                const uploadResult = await imageKit.files.upload({
                    file: await toFile(uploadedFile.buffer, uploadedFile.originalname || 'media'),
                    fileName: `${Date.now()}-${i}-${uploadedFile.originalname || 'media'}`,
                    folder: `specter/${userId}/posts`,
                });

                imageKitResults.push(uploadResult);

                mediaItems.push({
                    kind,
                    url: uploadResult.url,
                    fileId: uploadResult.fileId,
                    width: uploadedFile.width || undefined,
                    height: uploadedFile.height || undefined,
                    duration: uploadedFile.mimetype.startsWith('video/') ? Math.floor(uploadedFile.size / (1024 * 1024)) * 5 : undefined,
                    thumbnailUrl: undefined,
                    alt: req.validated.body.caption || undefined,
                    transformation: undefined,
                });
            } catch (error) {
                // Cleanup already-uploaded files on failure
                for (const prevResult of imageKitResults.slice(0, i)) {
                    try {
                        await imageKit.files.delete(prevResult.fileId);
                    } catch (cleanupError) {
                        logger.error({ err: cleanupError, fileId: prevResult.fileId }, 'Failed to cleanup orphaned upload');
                    }
                }
                throw error;
            }
        }
    }
    else if (req.body && req.body.fileId) {
        // ---- Flow B: Direct client-to-ImageKit upload ----
        // Client uploaded file directly using signed credentials from GET /api/media/auth
        // Server now verifies the already-uploaded file
        const { fileId } = req.body;
        const feature = 'posts'; // 'posts' or 'reels'

        try {
            const verifiedFile = await verifyUploadedFile(fileId, userId, feature);

            mediaItems = [{
                kind: 'image', // Will be corrected based on mime type below
                url: verifiedFile.url,
                fileId: verifiedFile.fileId,
                width: verifiedFile.width,
                height: verifiedFile.height,
                duration: verifiedFile.duration,
                thumbnailUrl: verifiedFile.thumbnailUrl,
                alt: req.validated.body.caption || undefined,
                transformation: undefined,
            }];

            imageKitResults = [{ fileId, ...verifiedFile }];
        } catch (error) {
            throw error; // verifyUploadedFile already throws ApiError with proper context
        }
    }
    else {
        throw ApiError.badRequest('An image is required to create a post');
    }

    // Determine post type based on media
    const type = mediaItems.length === 1 && mediaItems[0].kind === 'image' ? 'image' :
                 mediaItems.some(m => m.kind === 'reel') ? 'reel' : 'carousel';

    try {
        const [post] = await postModel.create([{
            caption: req.validated.body.caption,
            imgUrl: mediaItems.length > 0 ? mediaItems[0].url : undefined,
            media: mediaItems,
            user: req.user.id,
            type,
        }]);

        return sendSuccess(res, { post }, 201);
    } catch (error) {
        // Cleanup uploaded ImageKit files if DB creation fails
        // For Flow A: clean up server-mediated uploads
        // For Flow B: the file stays on ImageKit (it's a legitimate upload), but we may
        //            want to track the failure. For now, we log and re-throw.
        if (imageKitResults && imageKitResults.length > 0) {
            for (const result of imageKitResults) {
                try {
                    // Only cleanup if this looks like a server-mediated upload (has ImageKit result structure)
                    if (result.fileId && result.url) {
                        await imageKit.files.delete(result.fileId);
                    }
                } catch (cleanupError) {
                    logger.error({ err: cleanupError, fileId: result.fileId }, 'Failed to cleanup orphaned upload on post creation failure');
                }
            }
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