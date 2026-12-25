const mongoose = require('mongoose');
const storyModel = require('../models/story.model');
const userModel = require('../models/user.model');
const followModel = require('../models/follow.model');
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
const createStory = async (req, res) => {
    const { mediaUrl, mediaType, caption } = req.validated.body;
    const userId = req.user.id;

    // Validate user exists
    const user = await userModel.findById(userId);
    if (!user) {
        throw ApiError.notFound('User not found');
    }

    // Create story
    const story = await storyModel.create({
        user: userId,
        mediaUrl,
        mediaType,
        caption: caption || '',
        viewPrivacy: req.validated.body.viewPrivacy || 'public',
    });

    // Populate user data
    await story.populate('user', 'username profileImage');

    return story;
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
    const baseQuery = { user: userId, isEphemeral: true };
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
    const blockedIds = new Set(blockedUserIds.map(String));
    const visiblePrivateAuthorIds = [...new Set([
        ...followingAuthors.map(String),
        ...(viewerId ? [String(viewerId)] : []),
    ])].filter((authorId) => !blockedIds.has(authorId));
    const match = { isEphemeral: true, viewPrivacy: 'public' };

    if (cursor) {
        const decoded = decodeCursor(cursor);
        match.$or = [
            { createdAt: { $lt: decoded.createdAt } },
            { createdAt: decoded.createdAt, _id: { $lt: decoded._id } },
        ];
    }

    const privateAuthorIds = visiblePrivateAuthorIds.map((id) => new mongoose.Types.ObjectId(id));
    if (viewerId) {
        match.user = { $nin: blockedUserIds };
    }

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
        {
            $match: {
                $or: [
                    { 'storyAuthor.isPrivate': false },
                    { user: { $in: privateAuthorIds } },
                ],
            },
        },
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

module.exports = {
    createStory,
    getStoriesWithCloseFriends,
    getPublicStories,
};