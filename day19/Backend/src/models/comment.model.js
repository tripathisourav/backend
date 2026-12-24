const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'posts',
        required: [true, 'Post is required'],
    },
    // User who wrote the comment
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'User is required'],
    },
    // Comment content
    content: {
        type: String,
        required: [true, 'Comment content is required'],
        trim: true,
        maxlength: [2200, 'Comment must be at most 2200 characters'],
    },
    // Parent comment for replies (one level deep)
    // If null/undefined, it's a top-level comment
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'comments',
        default: null,
    },
    // Like count on the comment
    likesCount: {
        type: Number,
        default: 0,
    },
    // Whether comment is pinned (owner can pin their own top comment)
    isPinned: {
        type: Boolean,
        default: false,
    },
    // Soft delete flag
    isDeleted: {
        type: Boolean,
        default: false,
    },
    // Timestamps
}, { timestamps: true });

// Indexes
commentSchema.index({ post: 1, parent: 1, createdAt: -1 });
commentSchema.index({ user: 1, createdAt: -1 });
commentSchema.index({ post: 1, isPinned: -1, createdAt: -1 });

// Method to toggle like on comment
commentSchema.methods.toggleLike = async function() {
    const Comment = mongoose.model('comments', commentSchema);
    const comment = await Comment.findById(this._id);

    if (comment.isDeleted) {
        return { error: 'Cannot like deleted comment' };
    }

    // Unlike if already liked (simplified - real impl would track who liked)
    comment.likesCount += 1;
    await comment.save();

    return { likesCount: comment.likesCount };
};

// Static method to get comments for a post with pagination
commentSchema.statics.getComments = async function(postId, { limit = 10, cursor } = {}) {
    const query = { post: postId, isDeleted: false };

    if (cursor) {
        const { createdAt, _id } = cursor;
        query.$and = [
            ...(query.$and || []),
            { $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }] },
        ];
    }

    const comments = await this.find(query)
        .populate('user', 'username profileImage')
        .sort({ isPinned: -1, createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .lean();

    const hasMore = comments.length > limit;
    const data = hasMore ? comments.slice(0, limit) : comments;

    const lastComment = data[data.length - 1];

    return {
        comments: data.map(c => ({
            ...c,
            user: c.user ? { username: c.user.username, profileImage: c.user.profileImage } : null,
        })),
        nextCursor: hasMore && lastComment ? { createdAt: lastComment.createdAt, _id: lastComment._id } : null,
    };
};

const commentModel = mongoose.model('comments', commentSchema);

module.exports = commentModel;