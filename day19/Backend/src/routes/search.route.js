const express = require('express');
const searchController = require('../controllers/search.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
    searchUserSchema,
    searchPostsSchema,
    trendingTagsSchema,
    recentSearchBodySchema,
} = require('../validations/search.validation');

const searchRouter = express.Router();

// GET /api/search/users - Search for users
searchRouter.get(
    '/users',
    identifyUser,
    validate({ query: searchUserSchema }),
    searchController.searchUsers
);

// GET /api/search/posts - Search posts by caption/hashtag
searchRouter.get(
    '/posts',
    identifyUser,
    validate({ query: searchPostsSchema }),
    searchController.searchPosts
);

// GET /api/search/tags - Get trending tags
searchRouter.get(
    '/tags',
    identifyUser,
    validate({ query: trendingTagsSchema }),
    searchController.getTrendingTags
);

// GET /api/search/recent - Get recent searches
searchRouter.get(
    '/recent',
    identifyUser,
    searchController.getRecentSearches
);

searchRouter.post(
    '/recent',
    identifyUser,
    validate({ body: recentSearchBodySchema }),
    searchController.saveRecentSearch
);

searchRouter.delete(
    '/recent',
    identifyUser,
    searchController.clearRecentSearches
);

module.exports = searchRouter;