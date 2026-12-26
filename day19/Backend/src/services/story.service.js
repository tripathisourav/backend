const mongoose = require('mongoose');
const storyModel = require('../models/story.model');
const userModel = require('../models/user.model');
const followModel = require('../models/follow.model');
const storyViewModel = require('../models/storyView.model');
const { toFile } = require('@imagekit/nodejs');
const { getImageKit } = require('../config/imagekit');
const { logger } = require('../config/logger');
const { ApiError } = require('../common/ApiError');
const { decodeCursor, encodeCursor } = require('../utils/cursor');
const { hasBlockBetween, getBlockedUserIds } = require('./privacy.service');

/**
 * Check if a viewer is in the user's close friends list
 */
const isViewerCloseFriend = async (userId, viewerId) => {
    const user = await userModel.findById(userId).select('closeFriends');
    if (!user || !user.closeFriends) {
        return false;
    }
    return user.closeFriends.some(
        cf => cf.toString() === viewerId
    );
};

/**
 * Create a new story (echo)
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @returns {object} - Created story object
 */
const createStory = async ({ userId, file, caption, viewPrivacy = 'public', text, stickers }) => {
    if (!file) {
        throw ApiError.badRequest('Choose an image or video for your story');
    }
    if (file.mimetype.startsWith('image/') && file.size > 10 * 1024 * 1024) {
        throw ApiError.badRequest('Story images must be 10 MB or smaller');
    }

    const user = await userModel.findById(userId);
    if (!user) {
        throw ApiError.notFound('User not found');
    }

    const imageKit = getImageKit();
    let uploadedFile;
    try {
        uploadedFile = await imageKit.files.upload({
            file: await toFile(file.buffer, file.originalname || 'story-media'),
            fileName: `${Date.now()}-${file.originalname || 'story-media'}`,
            folder: `specter/${userId}/stories`,
        });
    } catch (error) {
        throw ApiError.badGateway('Could not upload story media, please try again');
    }

    try {
        const story = await storyModel.create({
            user: userId,
            mediaUrl: uploadedFile.url,
            fileId: uploadedFile.fileId,
            mediaType: file.mimetype.startsWith('video/') ? 'video' : 'image',
            caption: caption || '',
            text: text || '',
            stickers: stickers || [],
            viewPrivacy,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        await story.populate('user', 'username avatar');
        return story;
    } catch (error) {
        try {
            await imageKit.files.delete(uploadedFile.fileId);
        } catch (cleanupError) {
            logger.error({ err: cleanupError, fileId: uploadedFile.fileId }, 'Failed to remove orphaned story upload');
        }
        throw error;
    }
};

/**
 * Get stories for a user with pagination
 * If viewerId is provided, filter based on close friends status
 * @param {string} userId - The story owner's user ID
 * @param {object} options - Options including limit, cursor, and viewerId
 * @param {string} [options.viewerId] - The viewer's user ID for close friends filtering
 * @returns {object} - Stories data with pagination cursor
 */
const getStoriesWithCloseFriends = async (userId, { limit = 10, cursor, viewerId } = {}) => {
    const baseQuery = { user: userId, isEphemeral: true, expiresAt: { $gt: new Date() } };
    const isOwner = String(userId) === String(viewerId);
    if (!isOwner && viewerId && await hasBlockBetween(userId, viewerId)) {
        return { stories: [], nextCursor: null };
    }
    const owner = await userModel.findById(userId).select('isPrivate').lean();
    if (!owner) return { stories: [], nextCursor: null };
    const [isCloseFriend, isFollower] = viewerId && !isOwner
        ? await Promise.all([
            isViewerCloseFriend(userId, viewerId),
            followModel.exists({ follower: viewerId, following: userId, status: 'accepted' }),
        ])
        : [false, false];
    if (owner.isPrivate && !isOwner && !isFollower && !isCloseFriend) {
        return { stories: [], nextCursor: null };
    }
    const allowedPrivacy = isOwner
        ? ['public', 'followers', 'close_friends']
        : ['public', ...(isFollower ? ['followers'] : []), ...(isCloseFriend ? ['close_friends'] : [])];
    const query = { ...baseQuery, viewPrivacy: { $in: allowedPrivacy } };

    if (cursor) {
        const decoded = decodeCursor(cursor);
        query.$or = [
            { createdAt: { $lt: decoded.createdAt } },
            { createdAt: decoded.createdAt, _id: { $lt: decoded._id } },
        ];
    }

    const stories = await storyModel.find(query)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .populate('user', 'username avatar')
        .lean();

    const hasMore = stories.length > limit;
    const data = hasMore ? stories.slice(0, limit) : stories;

    const lastStory = data[data.length - 1];

    return {
        stories: data.map(s => ({
            ...s,
            user: s.user,
        })),
        nextCursor: hasMore && lastStory ? encodeCursor(lastStory) : null,
    };
};

/**
 * Get public stories feed with optional close friends filtering
 * @param {object} options - Options including limit, cursor, and viewerId
 * @param {string} [options.viewerId] - The viewer's user ID for close friends filtering
 * @returns {object} - Public stories data with pagination cursor
 */
const getPublicStories = async (options = {}) => {
    const { limit = 10, cursor, viewerId } = options;
    const [followingAuthors, blockedUserIds] = await Promise.all([
        viewerId
            ? followModel.find({ follower: viewerId, status: 'accepted' }).distinct('following')
            : [],
        viewerId ? getBlockedUserIds(viewerId) : [],
    ]);
    const blockedObjectIds = blockedUserIds.map((id) => new mongoose.Types.ObjectId(id));
    const followingIds = followingAuthors.map((id) => new mongoose.Types.ObjectId(id));
    const closeFriendAuthors = viewerId
        ? await userModel.find({ closeFriends: viewerId }).distinct('_id')
        : [];
    const match = {
        isEphemeral: true,
        expiresAt: { $gt: new Date() },
        ...(blockedObjectIds.length ? { user: { $nin: blockedObjectIds } } : {}),
    };

    if (cursor) {
        const decoded = decodeCursor(cursor);
        match.$or = [
            { createdAt: { $lt: decoded.createdAt } },
            { createdAt: decoded.createdAt, _id: { $lt: decoded._id } },
        ];
    }

    const visibilityBranches = viewerId
        ? [
            { user: new mongoose.Types.ObjectId(viewerId) },
            {
                viewPrivacy: 'public',
                $or: [
                    { 'storyAuthor.isPrivate': { $ne: true } },
                    { user: { $in: followingIds } },
                ],
            },
            { viewPrivacy: 'followers', user: { $in: followingIds } },
            { viewPrivacy: 'close_friends', user: { $in: closeFriendAuthors } },
        ]
        : [{ viewPrivacy: 'public', 'storyAuthor.isPrivate': { $ne: true } }];

    const stories = await storyModel.aggregate([
        { $match: match },
        {
            $lookup: {
                from: userModel.collection.name,
                localField: 'user',
                foreignField: '_id',
                as: 'storyAuthor',
            },
        },
        { $unwind: '$storyAuthor' },
        { $match: { $or: visibilityBranches } },
        { $sort: { createdAt: -1, _id: -1 } },
        { $limit: limit + 1 },
        { $set: { user: { _id: '$storyAuthor._id', username: '$storyAuthor.username', avatar: '$storyAuthor.avatar' } } },
        { $unset: 'storyAuthor' },
    ]);

    const hasMore = stories.length > limit;
    const data = hasMore ? stories.slice(0, limit) : stories;

    const lastStory = data[data.length - 1];

    return {
        stories: data.map(s => ({
            ...s,
            user: s.user,
        })),
        nextCursor: hasMore && lastStory ? encodeCursor(lastStory) : null,
    };
};

async function canViewStory(story, viewerId) {
    if (String(story.user) === String(viewerId)) return true;
    if (await hasBlockBetween(story.user, viewerId)) return false;

    const owner = await userModel.findById(story.user).select('isPrivate').lean();
    if (!owner) return false;
    const [isFollower, isCloseFriend] = await Promise.all([
        followModel.exists({ follower: viewerId, following: story.user, status: 'accepted' }),
        isViewerCloseFriend(story.user, viewerId),
    ]);
    if (owner.isPrivate && !isFollower && !isCloseFriend) return false;

    if (story.viewPrivacy === 'public') {
        return !owner.isPrivate || Boolean(isFollower) || Boolean(isCloseFriend);
    }
    if (story.viewPrivacy === 'followers') return Boolean(isFollower);
    return Boolean(isCloseFriend);
}

async function recordStoryView(storyId, viewerId) {
    const story = await storyModel.findOne({
        _id: storyId,
        isEphemeral: true,
        expiresAt: { $gt: new Date() },
    });
    if (!story || !(await canViewStory(story, viewerId))) {
        throw ApiError.notFound('Story not found');
    }
    if (String(story.user) === String(viewerId)) {
        return { viewsCount: story.viewsCount };
    }

    try {
        await storyViewModel.create({ story: storyId, viewer: viewerId });
    } catch (error) {
        if (error?.code !== 11000) throw error;
        return { viewsCount: story.viewsCount };
    }

    const updated = await storyModel.findByIdAndUpdate(
        storyId,
        { $inc: { viewsCount: 1 } },
        { returnDocument: 'after' }
    ).select('viewsCount').lean();
    return { viewsCount: updated.viewsCount };
}

/**
 * Get view records for a story - who viewed it and when
 */
async function getStoryViews(storyId) {
    const story = await storyModel.findById(storyId).select('viewsCount');
    if (!story) throw ApiError.notFound('Story not found');

    const views = await storyViewModel.find({ story: storyId })
        .sort({ viewedAt: -1 })
        .select('viewer viewedAt')
        .lean();

    return { viewsCount: story.viewsCount, viewRecords: views };
}

async function deleteStory(storyId, userId) {
    const story = await storyModel.findOne({ _id: storyId, user: userId, isEphemeral: true });
    if (!story) throw ApiError.notFound('Story not found');

    if (story.fileId) {
        const imageKit = getImageKit();
        try {
            await imageKit.files.delete(story.fileId);
        } catch (error) {
            logger.error({ err: error, storyId, fileId: story.fileId }, 'Could not delete story media');
            throw ApiError.badGateway('Could not delete story media, please try again');
        }
    }
    await story.deleteOne();
    return { deleted: true };
}

module.exports = {
    createStory,
    getStoriesWithCloseFriends,
    getPublicStories,
    recordStoryView,
    getStoryViews,
    deleteStory,
};