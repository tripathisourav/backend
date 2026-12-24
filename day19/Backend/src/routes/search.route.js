const express = require('express');
const searchController = require('../controllers/search.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { searchUserSchema, searchPostsSchema, searchTagsSchema } = require('../validations/search.validation');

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
    searchController.getTrendingTags
);

// GET /api/search/recent - Get recent searches
searchRouter.get(
    '/recent',
    identifyUser,
    searchController.getRecentSearches
);

module.exports = searchRouter;