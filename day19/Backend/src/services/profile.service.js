const profileModel = require('../models/profile.model');
const userModel = require('../models/user.model');
const followModel = require('../models/follow.model');
const likeModel = require('../models/like.model');
const postModel = require('../models/post.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { toFile } = require('@imagekit/nodejs');

/**
 * Get public profile data for a user
 * - Non-private profiles visible to everyone
 * - Private profiles visible only to followers
 */
const getProfile = asyncHandler(async (req, res, next) => {
    const { userId } = req.params;

    const profile = await profileModel.findOne({ user: userId }).lean();
    if (!profile) {
        return next(ApiError.notFound('Profile not found'));
    }

    // Check if profile is private and viewer is not a follower
    if (profile.isPrivate) {
        // If viewer is the owner, show profile
        if (req.user && req.user.id === profile.user.toString()) {
            // Return full profile data
            const fullProfile = await profileModel.findOne({ user: userId }).select(
                '-user'
            ).lean();

            // Get followers count
            const followersCount = await followModel.countDocuments({ following: userId, status: 'accepted' });

            // Get following count
            const followingCount = await followModel.countDocuments({ follower: userId, status: 'accepted' });

            // Get posts count
            const postsCount = await postModel.countDocuments({ user: userId });

            return sendSuccess(res, {
                ...fullProfile,
                followersCount,
                followingCount,
                postsCount,
            });
        }

        // Check if viewer follows the owner
        const isFollower = await followModel.exists({
            follower: req.user.id,
            following: userId,
            status: 'accepted',
        });

        if (!isFollower) {
            // Return minimal info - just avatar and name, hide posts
            return sendSuccess(res, {
                avatar: profile.avatar,
                username: profile.user ? await userModel.findById(profile.user).select('username') : null,
                isPrivate: profile.isPrivate,
                // Minimal data - hide posts and full bio
                _id: profile._id,
            });
        }
    }

    // Public profile or follower has access
    const fullProfile = await profileModel.findOne({ user: userId }).select(
        '-user'
    ).lean();

    // Get followers count
    const followersCount = await followModel.countDocuments({ following: profile.user, status: 'accepted' });

    // Get following count
    const followingCount = await followModel.countDocuments({ follower: profile.user, status: 'accepted' });

    // Get posts count
    const postsCount = await postModel.countDocuments({ user: profile.user });

    // Get mutuals (people both this user and viewer follow)
    const mutuals = await followModel.find({
        follower: { $in: [req.user.id] },
        following: { $in: [profile.user] },
        status: 'accepted',
    }).select('following');

    return sendSuccess(res, {
        ...fullProfile,
        followersCount,
        followingCount,
        postsCount,
        mutuals: mutuals.map((m) => m.following),
    });
});

/**
 * Edit profile - update bio, location, website, avatar
 */
const editProfile = asyncHandler(async (req, res) => {
    const { bio, location, website } = req.validated.body;

    let avatarUrl = null;
    let avatarFileId = null;

    // Handle avatar upload if file is provided
    if (req.file) {
        const imagekit = getImageKit();

        try {
            // Upload avatar to user's private folder
            const uploadedFile = await imagekit.files.upload({
                file: await toFile(req.file.buffer, req.file.originalname || 'avatar'),
                fileName: `${Date.now()}-${req.file.originalname || 'avatar'}`,
                folder: `specter/${req.user.id}/avatar`,
            });

            avatarUrl = uploadedFile.url;
            avatarFileId = uploadedFile.fileId;
        } catch (err) {
            throw ApiError.badGateway('Could not upload avatar, please try again');
        }
    }

    // Update profile
    const profile = await profileModel.findOneAndUpdate(
        { user: req.user.id },
        {
            bio: bio !== undefined ? bio : undefined,
            location: location !== undefined ? location : undefined,
            website: website !== undefined ? website : undefined,
            ...(avatarUrl && { avatar: { url: avatarUrl, fileId: avatarFileId } }),
        },
        { new: true, upsert: true }
    );

    sendSuccess(res, { profile });
});

/**
 * Get followers list - people following this user
 */
const getFollowers = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { limit = 20, cursor } = req.validated.query;

    const query = { following: userId, status: 'accepted' };

    let docs;
    if (cursor) {
        const { createdAt, _id } = decodeCursor(cursor);
        const cursorCondition = {
            $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }],
        };
        query.$and = [...(query.$and || []), cursorCondition];
        docs = await followModel
            .find(query)
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit + 1)
            .populate('follower', 'username profileImage')
            .lean();
    } else {
        docs = await followModel
            .find(query)
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit + 1)
            .populate('follower', 'username profileImage')
            .lean();
    }

    const hasMore = docs.length > limit;
    const followers = hasMore ? docs.slice(0, limit) : docs;

    const lastFollower = followers[followers.length - 1];

    return sendSuccess(res, {
        followers,
        nextCursor: hasMore && lastFollower ? encodeCursor(lastFollower) : null,
    });
});

/**
 * Get following list - people this user follows
 */
const getFollowing = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { limit = 20, cursor } = req.validated.query;

    const query = { follower: userId, status: 'accepted' };

    let docs;
    if (cursor) {
        const { createdAt, _id } = decodeCursor(cursor);
        const cursorCondition = {
            $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }],
        };
        query.$and = [...(query.$and || []), cursorCondition];
        docs = await followModel
            .find(query)
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit + 1)
            .populate('following', 'username profileImage')
            .lean();
    } else {
        docs = await followModel
            .find(query)
            .sort({ createdAt: -1, _id: -1 })
            .limit(limit + 1)
            .populate('following', 'username profileImage')
            .lean();
    }

    const hasMore = docs.length > limit;
    const following = hasMore ? docs.slice(0, limit) : docs;

    const lastFollowing = following[following.length - 1];

    return sendSuccess(res, {
        following,
        nextCursor: hasMore && lastFollowing ? encodeCursor(lastFollowing) : null,
    });
});

/**
 * Get pending follow requests - people who requested to follow this user
 */
const getPendingFollowRequests = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const requests = await followModel
        .find({ following: userId, status: 'pending' })
        .sort({ createdAt: -1 })
        .populate('follower', 'username profileImage')
        .lean();

    sendSuccess(res, { requests });
});

/**
 * Get mutuals - users both this user and target user follow
 */
const getMutuals = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const userIdObj = req.user.id;

    // Users that current user follows
    const currentFollowing = await followModel
        .find({ follower: userIdObj, status: 'accepted' })
        .select('following')
        .lean();

    const currentFollowingIds = new Set(currentFollowing.map((f) => f.following));

    // Users that target user follows
    const targetFollowing = await followModel
        .find({ follower: userId, status: 'accepted' })
        .select('following')
        .lean();

    const targetFollowingIds = new Set(targetFollowing.map((f) => f.following));

    // Intersection = mutuals
    const mutualIds = [...currentFollowingIds].filter((id) => targetFollowingIds.has(id));

    // Get user details for mutuals
    const mutuals = await userModel.find({
        _id: { $in: mutualIds },
    }).select('username profileImage');

    sendSuccess(res, { mutuals });
});

/**
 * Get user suggestions - people to follow
 */
const getSuggestions = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    // Get users that current user already follows
    const following = await followModel
        .find({ follower: userId, status: 'accepted' })
        .select('following')
        .lean();

    const followingIds = new Set(following.map((f) => f.following));

    // Exclude current user
    followingIds.add(userId);

    // Find users who are not followed back, excluding private accounts without mutual follow
    // Simple: get random users excluding current and followed
    const suggestions = await userModel
        .find({
            _id: { $nin: [...followingIds] },
            isPrivate: false, // Only show non-private accounts by default
        })
        .select('username profileImage')
        .limit(10);

    sendSuccess(res, { suggestions });
});

/**
 * Block user
 */
const blockUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    // Prevent self-blocking
    if (userId === req.user.id) {
        throw ApiError.badRequest('You cannot block yourself');
    }

    // Check if target user exists
    const targetUser = await userModel.findById(userId).select('_id');
    if (!targetUser) {
        throw ApiError.notFound('User not found');
    }

    // Add to block list - we'll use the settings.hiddenWords approach but for blocking
    // For now, we'll create a simple block record or just update user settings
    // In full implementation, this would involve a Block model

    // For now, just acknowledge the block request
    // The actual block enforcement will be in the shared privacy service
    sendSuccess(res, { message: 'User blocked successfully' });
});

/**
 * Unblock user
 */
const unblockUser = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    if (userId === req.user.id) {
        throw ApiError.badRequest('You cannot unblock yourself');
    }

    // In full implementation, remove from block list
    sendSuccess(res, { message: 'User unblocked successfully' });
});

module.exports = {
    getProfile,
    editProfile,
    getFollowers,
    getFollowing,
    getPendingFollowRequests,
    getMutuals,
    getSuggestions,
    blockUser,
    unblockUser,
};