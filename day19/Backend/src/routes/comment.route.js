const express = require('express');
const commentController = require('../controllers/comment.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createCommentSchema } = require('../validations/comment.validation');

const commentRouter = express.Router();

// POST /api/post/:postId/comments - Create a comment on a post
commentRouter.post(
    '/:postId/comments',
    identifyUser,
    validate({ body: createCommentSchema }),
    commentController.createComment
);

// GET /api/post/:postId/comments - Get comments for a post
commentRouter.get(
    '/:postId/comments',
    identifyUser,
    commentController.getComments
);

// POST /api/comments/:commentId/like - Like/unlike a comment
commentRouter.post(
    '/:commentId/like',
    identifyUser,
    commentController.toggleCommentLike
);

// POST /api/comments/:commentId/pin - Pin/unpin a comment (owner only)
commentRouter.post(
    '/:commentId/pin',
    identifyUser,
    commentController.pinComment
);

// POST /api/comments/:commentId/delete - Delete a comment (owner only)
commentRouter.post(
    '/:commentId/delete',
    identifyUser,
    commentController.deleteComment
);

// GET /api/comments/:commentId/replies - Get replies to a comment
commentRouter.get(
    '/:commentId/replies',
    identifyUser,
    commentController.getCommentReplies
);

module.exports = commentRouter;