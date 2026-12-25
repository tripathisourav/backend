const postModel = require('../models/post.model');
const likeModel = require('../models/like.model');
const followModel = require('../models/follow.model');
const { decodeCursor, encodeCursor } = require('../utils/cursor');
const { getBlockedUserIds, hasBlockBetween } = require('./privacy.service');
const { ApiError } = require('../common/ApiError');

// Post ke sath author ka sirf public data bhejte hain - email/password kabhi nahi.
const PUBLIC_USER_FIELDS = 'username profileImage bio';

async function ensurePostReadable(postId, viewerId) {
    const post = await postModel.findById(postId).populate('user', 'isPrivate');
    if (!post) throw ApiError.notFound('Post not found');

    const ownerId = String(post.user?._id ?? post.user);
    if (ownerId !== String(viewerId)) {
        if (await hasBlockBetween(ownerId, viewerId)) {
            throw ApiError.notFound('Post not found');
        }
        if (
            post.user?.isPrivate &&
            !(await followModel.exists({ follower: viewerId, following: ownerId, status: 'accepted' }))
        ) {
            throw ApiError.notFound('Post not found');
        }
    }
    return post;
}

// Cursor pagination wala post listing (createdAt + _id keyset, skip nahi).
// Feed aur "apni posts" dono yahi use karte hain.
async function listPostsPage({ filter = {}, viewerId, limit = 20, cursor } = {}) {
    const query = { ...filter };

    if (viewerId) {
        const blockedUserIds = await getBlockedUserIds(viewerId);
        if (blockedUserIds.length) {
            query.$and = [...(query.$and || []), { user: { $nin: blockedUserIds } }];
        }
    }

    if (cursor) {
        const { createdAt, _id } = decodeCursor(cursor);

        // Same timestamp wale posts bhi theek order me aayein isliye dono fields compare karte hain
        const cursorCondition = {
            $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }],
        };

        query.$and = [...(query.$and || []), cursorCondition];
    }

    // limit + 1 laakar pata karte hain ki next page exist karta hai ya nahi
    const docs = await postModel
        .find(query)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .populate('user', PUBLIC_USER_FIELDS)
        .lean();

    const hasMore = docs.length > limit;
    const posts = hasMore ? docs.slice(0, limit) : docs;

    // N+1 fix: pehle har post ke liye alag like query chalti thi, ab ek hi $in query
    if (viewerId && posts.length > 0) {
        const likes = await likeModel
            .find({ user: viewerId, post: { $in: posts.map((post) => post._id) } })
            .select('post')
            .lean();

        const likedPostIds = new Set(likes.map((like) => String(like.post)));

        for (const post of posts) {
            post.isLiked = likedPostIds.has(String(post._id));
        }
    }

    const lastPost = posts[posts.length - 1];

    return {
        posts,
        nextCursor: hasMore && lastPost ? encodeCursor(lastPost) : null,
    };
}

module.exports = { listPostsPage, PUBLIC_USER_FIELDS, ensurePostReadable };
