const express = require('express');
const profileController = require('../controllers/profile.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
    profileEditSchema,
    userIdParamsSchema,
    paginationQuerySchema,
} = require('../validations/profile.validation');

const profileRouter = express.Router();

// GET /api/profile/:userId - Get public profile data
profileRouter.get(
    '/:userId',
    identifyUser,
    validate({ params: userIdParamsSchema }),
    profileController.getProfile
);

// PUT /api/profile - Edit profile (bio, location, website, avatar)
profileRouter.put(
    '/',
    identifyUser,
    validate({ body: profileEditSchema }),
    profileController.editProfile
);

// GET /api/profile/:userId/followers - Get followers list
profileRouter.get(
    '/:userId/followers',
    identifyUser,
    validate({ params: userIdParamsSchema, query: paginationQuerySchema }),
    profileController.getFollowers
);

// GET /api/profile/:userId/following - Get following list
profileRouter.get(
    '/:userId/following',
    identifyUser,
    validate({ params: userIdParamsSchema, query: paginationQuerySchema }),
    profileController.getFollowing
);

// GET /api/profile/:userId/requests - Get pending follow requests
profileRouter.get(
    '/:userId/requests',
    identifyUser,
    validate({ params: userIdParamsSchema }),
    profileController.getPendingFollowRequests
);

// GET /api/profile/:userId/mutuals - Get mutual followers
profileRouter.get(
    '/:userId/mutuals',
    identifyUser,
    validate({ params: userIdParamsSchema }),
    profileController.getMutuals
);

// GET /api/profile/:userId/suggestions - Get follow suggestions
profileRouter.get(
    '/:userId/suggestions',
    identifyUser,
    validate({ params: userIdParamsSchema }),
    profileController.getSuggestions
);

// POST /api/profile/block - Block a user
profileRouter.post(
    '/block/:userId',
    identifyUser,
    validate({ params: userIdParamsSchema }),
    profileController.blockUser
);

// POST /api/profile/unblock - Unblock a user
profileRouter.post(
    '/unblock/:userId',
    identifyUser,
    validate({ params: userIdParamsSchema }),
    profileController.unblockUser
);

module.exports = profileRouter;