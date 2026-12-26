const userModel = require('../models/user.model');
const postModel = require('../models/post.model');
const followModel = require('../models/follow.model');
const searchHistoryModel = require('../models/searchHistory.model');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { getBlockedUserIds } = require('../services/privacy.service');

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getVisibleAuthorIds(viewerId) {
    const [following, publicUsers, blockedUserIds] = await Promise.all([
        followModel.find({ follower: viewerId, status: 'accepted' }).distinct('following'),
        userModel.find({ isPrivate: false }).distinct('_id'),
        getBlockedUserIds(viewerId),
    ]);
    const blockedIds = new Set(blockedUserIds.map(String));
    return [...new Set([String(viewerId), ...following.map(String), ...publicUsers.map(String)])]
        .filter((userId) => !blockedIds.has(userId));
}

/**
 * Search for users by username or name
 */
const searchUsers = asyncHandler(async (req, res) => {
    const { query } = req.validated.query;
    const { limit = 10 } = req.validated.query;

    // Search in username and name fields using regex
    const blockedUserIds = await getBlockedUserIds(req.user.id);
    const users = await userModel.find({
        $or: [
            { username: { $regex: escapeRegex(query), $options: 'i' } },
            { name: { $regex: escapeRegex(query), $options: 'i' } }
        ],
        isPrivate: false,
        _id: { $nin: [req.user.id, ...blockedUserIds] },
    })
        .select('username avatar name bio')
        .limit(limit);

    const followRecords = users.length
        ? await followModel.find({
            follower: req.user.id,
            following: { $in: users.map(({ _id }) => _id) },
        }).select('following status').lean()
        : [];
    const followStatusByUser = new Map(
        followRecords.map(({ following, status }) => [String(following), status])
    );

    sendSuccess(res, {
        users: users.map(u => ({
            _id: u._id,
            username: u.username,
            avatar: u.avatar,
            name: u.name,
            bio: u.bio,
            followStatus: followStatusByUser.get(String(u._id)) || null,
        })),
        query,
    });
});

/**
 * Search posts by caption content or hashtags
 */
const searchPosts = asyncHandler(async (req, res) => {
    const { query, type = 'all', limit = 10 } = req.validated.query;
    const viewerId = req.user.id;
    const visibleAuthorIds = await getVisibleAuthorIds(viewerId);
    const normalizedQuery = type === 'tags' ? query.replace(/^#/, '') : query;

    const searchQuery = {
        isDeleted: false,
        user: { $in: visibleAuthorIds },
        caption: { $regex: escapeRegex(normalizedQuery), $options: 'i' },
    };
    if (type === 'users' || type === 'collections') {
        return sendSuccess(res, { posts: [], query, type });
    }
    if (type === 'tags') {
        searchQuery.caption = { $regex: `#${escapeRegex(normalizedQuery)}(?:\\b|$)`, $options: 'i' };
    }

    const posts = await postModel.find(searchQuery)
        .populate('user', 'username avatar')
        .sort({ createdAt: -1 })
        .limit(limit + 1);

    const hasMore = posts.length > limit;
    const data = hasMore ? posts.slice(0, limit) : posts;

    sendSuccess(res, {
        posts: data.map(p => {
            // Support new media[] model: use first media item's URL, fallback to legacy imgUrl
            let mediaUrl = null;
            if (p.media && p.media.length > 0) {
                mediaUrl = p.media[0].url || p.media[0].fileId ? p.media[0].url : null;
            }
            if (!mediaUrl) mediaUrl = p.imgUrl || null;

            return {
                _id: p._id,
                caption: p.caption,
                mediaUrl,
                likesCount: p.likesCount,
                commentsCount: p.commentsCount,
                user: p.user ? {
                    username: p.user.username,
                    avatar: p.user.avatar,
                } : null,
                createdAt: p.createdAt,
            };
        }),
        query,
        type,
    });
});

/**
 * Get trending tags from popular posts
 */
const getTrendingTags = asyncHandler(async (req, res) => {
    const { limit = 10 } = req.validated.query;
    const visibleAuthorIds = await getVisibleAuthorIds(req.user.id);

    // Extract tags from recent popular posts' captions
    // This is a simplified approach - in production, would use a proper tag database
    const posts = await postModel.find({
        isDeleted: false,
        user: { $in: visibleAuthorIds },
        caption: /#(\w+)/,
    })
        .sort({ likesCount: -1 })
        .limit(50);

    // Count tag frequencies
    const tagCounts = {};
    posts.forEach(post => {
        const matches = post.caption.match(/#(\w+)/g) || [];
        matches.forEach(tag => {
            const tagName = tag.toLowerCase();
            tagCounts[tagName] = (tagCounts[tagName] || 0) + 1;
        });
    });

    // Sort by frequency and take top N
    const trending = Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([tag, count]) => ({ tag, count }));

    sendSuccess(res, { trendingTags: trending, limit });
});

/**
 * Get recent searches for the authenticated user
 */
const getRecentSearches = asyncHandler(async (req, res) => {
    const recentSearches = await searchHistoryModel.find({ user: req.user.id })
        .sort({ updatedAt: -1, _id: -1 })
        .limit(10)
        .select('query type updatedAt')
        .lean();
    sendSuccess(res, { recentSearches });
});

const saveRecentSearch = asyncHandler(async (req, res) => {
    const { query, type } = req.validated.body;
    const normalizedQuery = query.trim().toLowerCase();
    const search = await searchHistoryModel.findOneAndUpdate(
        { user: req.user.id, query: normalizedQuery, type },
        { $set: { updatedAt: new Date() } },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    const newestSearches = await searchHistoryModel.find({ user: req.user.id })
        .sort({ updatedAt: -1, _id: -1 })
        .select('_id')
        .limit(10)
        .lean();
    if (newestSearches.length) {
        await searchHistoryModel.deleteMany({
            user: req.user.id,
            _id: { $nin: newestSearches.map(({ _id }) => _id) },
        });
    }

    sendSuccess(res, { search: { query: search.query, type: search.type } }, 201);
});

const clearRecentSearches = asyncHandler(async (req, res) => {
    await searchHistoryModel.deleteMany({ user: req.user.id });
    sendSuccess(res, { cleared: true });
});

module.exports = {
    searchUsers,
    searchPosts,
    getTrendingTags,
    getRecentSearches,
    saveRecentSearch,
    clearRecentSearches,
};