const followModel = require('../models/follow.model');
const userModel = require('../models/user.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { hasBlockBetween } = require('../services/privacy.service');

// Follow responses me sirf public fields populate karte hain (email kabhi nahi)
const PUBLIC_USER_FIELDS = 'username profileImage bio';

// POST /api/users/follow/:userId
const followUserController = asyncHandler(async (req, res) => {
    const followerId = req.user.id;
    const { userId: followingId } = req.validated.params;

    if (followerId === followingId) {
        throw ApiError.badRequest('You cannot follow yourself');
    }

    const followee = await userModel.findById(followingId).select('_id').lean();

    if (!followee) {
        throw ApiError.notFound('User not found');
    }

    if (await hasBlockBetween(followerId, followingId)) {
        throw ApiError.forbidden('You cannot follow this user');
    }

    // (follower, following) pair unique hai. Rejected request ko user dobara bhej sakta hai.
    const existingFollow = await followModel.findOne({ follower: followerId, following: followingId });

    if (existingFollow) {
        if (existingFollow.status === 'rejected') {
            existingFollow.status = 'pending';
            await existingFollow.save();

            return sendSuccess(res, { follow: existingFollow.toObject() }, 201);
        }

        throw ApiError.conflict(
            existingFollow.status === 'accepted'
                ? 'You already follow this user'
                : 'Follow request already sent'
        );
    }

    const followRecord = await followModel.create({
        follower: followerId,
        following: followingId,
        status: 'pending',
    });

    sendSuccess(res, { follow: followRecord.toObject() }, 201);
});

// PATCH /api/users/follow/accept/:id
const acceptFollowController = asyncHandler(async (req, res) => {
    const { id: followId } = req.validated.params;
    const userId = req.user.id;

    // Ownership check query me hi hai: sirf woh request match hoti hai jiska "following" current user hai.
    // Koi dusra user is id ko accept karega to query match nahi karegi -> 404 (pehle undefined userId crash karta tha).
    // 'accepted' bhi allowed hai taki double-click idempotent rahe.
    const follow = await followModel.findOneAndUpdate(
        { _id: followId, following: userId, status: { $in: ['pending', 'accepted'] } },
        { $set: { status: 'accepted' } },
        { returnDocument: 'after' }
    );

    if (!follow) {
        throw ApiError.notFound('Follow request not found');
    }

    sendSuccess(res, { follow: follow.toObject() });
});

// PATCH /api/users/follow/reject/:id
const rejectFollowController = asyncHandler(async (req, res) => {
    const { id: followId } = req.validated.params;

    // Pehle koi bhi kisi ki bhi request reject kar sakta tha (IDOR). Ab ownership + pending check query me hai.
    const follow = await followModel.findOneAndUpdate(
        { _id: followId, following: req.user.id, status: 'pending' },
        { $set: { status: 'rejected' } },
        { returnDocument: 'after' }
    );

    if (!follow) {
        throw ApiError.notFound('Follow request not found');
    }

    sendSuccess(res, { follow: follow.toObject() });
});

// GET /api/users/follow/requests
// Query meaning: people who requested to follow me
const getPendingRequests = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const requests = await followModel
        .find({ following: userId, status: 'pending' })
        .sort({ createdAt: -1 })
        .populate('follower', PUBLIC_USER_FIELDS)
        .lean();

    sendSuccess(res, { requests });
});

// POST /api/users/unfollow/:userId
const unfollowUserController = asyncHandler(async (req, res) => {
    const followerId = req.user.id;
    const { userId: followingId } = req.validated.params;

    if (followerId === followingId) {
        throw ApiError.badRequest('You cannot unfollow yourself');
    }

    const followee = await userModel.findById(followingId).select('_id').lean();

    if (!followee) {
        throw ApiError.notFound('User not found');
    }

    // Accepted follow aur pending request dono cancel ho jate hain; agar kuch nahi tha to bhi 200 (idempotent)
    const deletedFollow = await followModel.findOneAndDelete({ follower: followerId, following: followingId });

    sendSuccess(res, { removed: Boolean(deletedFollow) });
});

module.exports = {
    followUserController,
    unfollowUserController,
    getPendingRequests,
    acceptFollowController,
    rejectFollowController,
};
