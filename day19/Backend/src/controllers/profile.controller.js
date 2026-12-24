const profileService = require('../services/profile.service');
const userModel = require('../models/user.model');
const followModel = require('../models/follow.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { toFile } = require('@imagekit/nodejs');

// Get public profile data for a user
const getProfile = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    const profile = await profileService.getProfile(req, res);

    if (!profile) {
        // Profile not found - create a minimal one for the user
        // This handles the case where a user exists but has no profile yet
        const user = await userModel.findById(userId);

        if (!user) {
            throw ApiError.notFound('User not found');
        }

        // Return basic user info
        return sendSuccess(res, {
            avatar: 'https://ik.imagekit.io/yotm0kiwn/defaultUser.webp',
            isPrivate: user.isPrivate,
            followersCount: 0,
            followingCount: 0,
            postsCount: 0,
        });
    }

    sendSuccess(res, profile);
});

// Edit profile - update bio, location, website, avatar
const editProfile = asyncHandler(async (req, res) => {
    const result = await profileService.editProfile(req, res);

    if (!result) {
        throw ApiError.internal('Failed to edit profile');
    }

    sendSuccess(res, result);
});

// Get followers list - people following this user
const getFollowers = asyncHandler(async (req, res) => {
    const result = await profileService.getFollowers(req, res);

    if (!result) {
        throw ApiError.internal('Failed to fetch followers');
    }

    sendSuccess(res, result);
});

// Get following list - people this user follows
const getFollowing = asyncHandler(async (req, res) => {
    const result = await profileService.getFollowing(req, res);

    if (!result) {
        throw ApiError.internal('Failed to fetch following');
    }

    sendSuccess(res, result);
});

// Get pending follow requests - people who requested to follow this user
const getPendingFollowRequests = asyncHandler(async (req, res) => {
    const result = await profileService.getPendingFollowRequests(req, res);

    if (!result) {
        throw ApiError.internal('Failed to fetch pending requests');
    }

    sendSuccess(res, result);
});

// Get mutuals - users both this user and target user follow
const getMutuals = asyncHandler(async (req, res) => {
    const result = await profileService.getMutuals(req, res);

    if (!result) {
        throw ApiError.internal('Failed to fetch mutuals');
    }

    sendSuccess(res, result);
});

// Get user suggestions - people to follow
const getSuggestions = asyncHandler(async (req, res) => {
    const result = await profileService.getSuggestions(req, res);

    if (!result) {
        throw ApiError.internal('Failed to fetch suggestions');
    }

    sendSuccess(res, result);
});

// Block user
const blockUser = asyncHandler(async (req, res) => {
    const result = await profileService.blockUser(req, res);

    if (!result) {
        throw ApiError.internal('Failed to block user');
    }

    sendSuccess(res, result);
});

// Unblock user
const unblockUser = asyncHandler(async (req, res) => {
    const result = await profileService.unblockUser(req, res);

    if (!result) {
        throw ApiError.internal('Failed to unblock user');
    }

    sendSuccess(res, result);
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