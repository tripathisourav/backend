const express = require('express');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { addCloseFriendSchema, removeCloseFriendSchema, getCloseFriendsSchema } = require('../validations/close-friends.validation');
const { asyncHandler } = require('../common/asyncHandler');
const { ApiError } = require('../common/ApiError');
const { sendSuccess } = require('../common/response');
const userModel = require('../models/user.model');

const closeFriendsRouter = express.Router();

// GET /api/stories/close-friends - Get user's close friends list
closeFriendsRouter.get(
    '/',
    identifyUser,
    asyncHandler(async (req, res) => {
        const userId = req.user.id;

        const user = await userModel.findById(userId).select('closeFriends');
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        // Populate the close friends with user data
        const closeFriends = await userModel.find({
            _id: { $in: user.closeFriends },
        }).select('username profileImage');

        sendSuccess(res, { closeFriends });
    })
);

// POST /api/stories/close-friends/:userId - Add user to close friends
closeFriendsRouter.post(
    '/:userId',
    identifyUser,
    validate({ params: addCloseFriendSchema }),
    asyncHandler(async (req, res) => {
        const currentUserId = req.user.id;
        const { userId: targetUserId } = req.params;

        // Don't allow adding yourself as a close friend
        if (currentUserId === targetUserId) {
            throw ApiError.badRequest('You cannot add yourself as a close friend');
        }

        // Check if the target user exists
        const targetUser = await userModel.findById(targetUserId);
        if (!targetUser) {
            throw ApiError.notFound('User not found');
        }

        // Add user to close friends list
        const currentUser = await userModel.findByIdAndUpdate(
            currentUserId,
            { $addToSet: { closeFriends: targetUserId } },
            { returnDocument: 'after', runValidators: true }
        ).select('closeFriends');

        // Populate the close friends with user data
        const closeFriends = await userModel.find({
            _id: { $in: currentUser.closeFriends },
        }).select('username profileImage');

        sendSuccess(res, { closeFriends, message: 'User added to close friends' });
    })
);

// DELETE /api/stories/close-friends/:userId - Remove user from close friends
closeFriendsRouter.delete(
    '/:userId',
    identifyUser,
    validate({ params: removeCloseFriendSchema }),
    asyncHandler(async (req, res) => {
        const currentUserId = req.user.id;
        const { userId: targetUserId } = req.params;

        // Remove user from close friends list
        const currentUser = await userModel.findByIdAndUpdate(
            currentUserId,
            { $pull: { closeFriends: targetUserId } },
            { returnDocument: 'after', runValidators: true }
        ).select('closeFriends');

        // Populate the close friends with user data
        const closeFriends = await userModel.find({
            _id: { $in: currentUser.closeFriends },
        }).select('username profileImage');

        sendSuccess(res, { closeFriends, message: 'User removed from close friends' });
    })
);

module.exports = closeFriendsRouter;