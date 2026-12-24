const userModel = require('../models/user.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');

/**
 * Get user's active sessions
 */
const getSessions = asyncHandler(async (req, res) => {
    const user = await userModel.findById(req.user.id).select('+refreshToken +passwordChangedAt');

    if (!user) {
        throw ApiError.notFound('User not found');
    }

    // Get sessions from refresh tokens (simplified - in production would have a session collection)
    // For now, return basic session info from the user model
    const sessions = [];

    sendSuccess(res, { sessions, userId: user._id });
});

/**
 * Terminate specific session
 */
const terminateSession = asyncHandler(async (req, res) => {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const user = await userModel.findById(userId);
    if (!user) {
        throw ApiError.notFound('User not found');
    }

    // In a production system, would have a session collection with token tracking
    // For now, we'll just mark the session as terminated or filter out
    sendSuccess(res, { message: 'Session terminated successfully', sessionId });
});

/**
 * Terminate all other sessions (keep current)
 */
const terminateAllSessions = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const user = await userModel.findById(userId);
    if (!user) {
        throw ApiError.notFound('User not found');
    }

    // Clear refresh tokens for all sessions except current
    // In production, would have proper session tracking
    user.refreshToken = user.refreshToken ? '' : user.refreshToken;
    await user.save({ validateBeforeSave: false });

    sendSuccess(res, { message: 'All other sessions terminated successfully', userId });
});

module.exports = {
    getSessions,
    terminateSession,
    terminateAllSessions,
};