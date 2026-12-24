const express = require('express');
const followController = require('../controllers/follow.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { userIdParamsSchema, followRequestParamsSchema } = require('../validations/follow.validation');

const userRouter = express.Router();

/**
 * @route POST /api/users/follow/:userId
 * @description Follow a user (follow request create hota hai)
 * @access Private
 */
userRouter.post('/follow/:userId', identifyUser, validate({ params: userIdParamsSchema }), followController.followUserController);

/**
 * @route POST /api/users/unfollow/:userId
 * @description Unfollow a user / pending request cancel
 * @access Private
 */
userRouter.post('/unfollow/:userId', identifyUser, validate({ params: userIdParamsSchema }), followController.unfollowUserController);

/**
 * @route PATCH /api/users/follow/accept/:id
 * @description Accept follow request (sirf receiver)
 * @access Private
 */
userRouter.patch('/follow/accept/:id', identifyUser, validate({ params: followRequestParamsSchema }), followController.acceptFollowController);

/**
 * @route PATCH /api/users/follow/reject/:id
 * @description Reject follow request (sirf receiver)
 * @access Private
 */
userRouter.patch('/follow/reject/:id', identifyUser, validate({ params: followRequestParamsSchema }), followController.rejectFollowController);

/**
 * @route GET /api/users/follow/requests
 * @description Logged in user ko aayi pending follow requests
 * @access Private
 */
userRouter.get('/follow/requests', identifyUser, followController.getPendingRequests);

module.exports = userRouter;
