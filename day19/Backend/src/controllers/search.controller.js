const userModel = require('../models/user.model');
const postModel = require('../models/post.model');
const likeModel = require('../models/like.model');
const collectionModel = require('../models/collection.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');

/**
 * Search for users by username or name
 */
const searchUsers = asyncHandler(async (req, res) => {
    const { query } = req.validated.query;
    const { limit = 10 } = req.validated.query;

    // Search in username and name fields using regex
    const users = await userModel.find({
        $or: [
            { username: { $regex: query, $options: 'i' } },
            { name: { $regex: query, $options: 'i' } }
        ],
        isPrivate: false  // Only search public users
    })
        .select('username profileImage name bio')
        .limit(limit);

    sendSuccess(res, {
        users: users.map(u => ({
            _id: u._id,
            username: u.username,
            profileImage: u.profileImage,
            name: u.name,
            bio: u.bio,
        })),
        query,
    });
});

/**
 * Search posts by caption content or hashtags
 */
const searchPosts = asyncHandler(async (req, res) => {
    const { query, type = 'all', limit = 10 } = req.validated.query;

    // Build search query for post captions
    const searchQuery = {
        isDeleted: false,
        $or: [
            { caption: { $regex: query, $options: 'i' } },
        ],
    };

    // If searching for tags, also search for #tag patterns in captions
    if (type !== 'users' && type !== 'collections') {
        searchQuery.$or.push({
            caption: { $regex: /#(\w+)/g }
        });
    }

    const posts = await postModel.find(searchQuery)
        .populate('user', 'username profileImage')
        .sort({ createdAt: -1 })
        .limit(limit);

    const hasMore = posts.length > limit;
    const data = hasMore ? posts.slice(0, limit) : posts;

    sendSuccess(res, {
        posts: data.map(p => ({
            _id: p._id,
            caption: p.caption,
            mediaUrl: p.mediaUrl,
            likesCount: p.likesCount,
            commentsCount: p.commentsCount,
            user: {
                username: p.user.username,
                profileImage: p.user.profileImage,
            },
            createdAt: p.createdAt,
        })),
        query,
        type,
    });
});

/**
 * Get trending tags from popular posts
 */
const getTrendingTags = asyncHandler(async (req, res) => {
    const { limit = 10 } = req.validated.query;

    // Extract tags from recent popular posts' captions
    // This is a simplified approach - in production, would use a proper tag database
    const posts = await postModel.find({
        isDeleted: false,
        caption: /#(\w+)/g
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
 * Get recent searches for a user (from local storage or session)
 */
const getRecentSearches = asyncHandler(async (req, res) => {
    const { user } = req;

    // In a production app, this would query a search history collection
    // For now, return empty array or mock data
    sendSuccess(res, { recentSearches: [], userId: user.id });
});

module.exports = {
    searchUsers,
    searchPosts,
    getTrendingTags,
    getRecentSearches,
};