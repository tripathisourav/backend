const commentService = require('../services/comment.service')

module.exports = {
    createComment: commentService.createComment,
    getComments: commentService.getComments,
    toggleCommentLike: commentService.toggleCommentLike,
    pinComment: commentService.pinComment,
    deleteComment: commentService.deleteComment,
    getCommentReplies: commentService.getCommentReplies,
}
