const storyModel = require('../models/story.model');
const postModel = require('../models/post.model');
const userModel = require('../models/user.model');
const likeModel = require('../models/like.model');
const { ApiError } = require('../common/ApiError');
const { sendSuccess } = require('../common/response');
const { toFile } = require('@imagekit/nodejs');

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

    let query;
    if (viewerId) {
        // Get the story owner's close friends list
        const isCloseFriend = await isViewerCloseFriend(userId, viewerId);

        // Build query based on viewing permissions:
        // - viewPrivacy 'public': always visible
        // - viewPrivacy 'followers': visible to followers AND close friends
        // - viewPrivacy 'close_friends': visible only to close friends
        const closeFriendsCondition = isCloseFriend
            ? { $or: [{ viewPrivacy: 'close_friends' }, { viewPrivacy: 'followers' }] }
            : { viewPrivacy: 'public' };

        query = {
            ...baseQuery,
            ...closeFriendsCondition,
        };
    } else {
        query = {
            ...baseQuery,
            viewPrivacy: 'public',
        };
    }

    const { stories, nextCursor } = await storyModel.find(query)
        .sort({ createdAt: -1 })
        .limit(limit + 1)
        .lean();

    const hasMore = stories.length > limit;
    const data = hasMore ? stories.slice(0, limit) : stories;

    const lastStory = data[data.length - 1];

    return {
        stories: data.map(s => ({
            ...s,
            user: {
                username: s.user.username,
                profileImage: s.user.profileImage,
            },
        })),
        nextCursor: hasMore && lastStory ? { createdAt: lastStory.createdAt, _id: lastStory._id } : null,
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

    // Build query based on whether we have a viewer
    let query = { isEphemeral: true, viewPrivacy: 'public' };

    if (viewerId) {
        // Get the viewer's close friends list
        // For public stories feed, include public stories.
        // Close friends stories from followed users would be handled separately.
        query = { isEphemeral: true, viewPrivacy: 'public' };
    }

    if (cursor) {
        const { createdAt, _id } = cursor;
        query.$and = [
            ...(query.$and || []),
            { $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }] },
        ];
    }

    const stories = await storyModel.find(query)
        .sort({ createdAt: -1 })
        .limit(limit + 1)
        .lean();

    const hasMore = stories.length > limit;
    const data = hasMore ? stories.slice(0, limit) : stories;

    const lastStory = data[data.length - 1];

    return {
        stories: data.map(s => ({
            ...s,
            user: {
                username: s.user.username,
                profileImage: s.user.profileImage,
            },
        })),
        nextCursor: hasMore && lastStory ? { createdAt: lastStory.createdAt, _id: lastStory._id } : null,
    };
};

module.exports = {
    createStory,
    getStoriesWithCloseFriends,
    getPublicStories,
};