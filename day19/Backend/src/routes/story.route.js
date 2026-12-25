const express = require('express');
const storyController = require('../controllers/story.controller');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
    createStorySchema,
    createHighlightSchema,
    addStoryToHighlightSchema,
    updateHighlightSchema,
    storyUserParamsSchema,
} = require('../validations/story.validation');
const closeFriendsRouter = require('./close-friends.route');
const { paginationQuerySchema } = require('../validations/post.validation');

const storyRouter = express.Router();

// POST /api/stories - Create a new story (echo)
// Public: anyone can view, but only authenticated users can create
storyRouter.post(
    '/',
    identifyUser,
    validate({ body: createStorySchema }),
    storyController.createStory
);

// GET /api/stories/public - Get public stories feed (no auth required for viewing, but identifUser middleware will handle)
storyRouter.get(
    '/public',
    validate({ query: paginationQuerySchema }),
    storyController.getPublicStories
);

// POST /api/highlights - Create a new highlight
storyRouter.post(
    '/highlights',
    identifyUser,
    validate({ body: createHighlightSchema }),
    storyController.createHighlight
);

// POST /api/highlights/:highlightId/stories - Add a story to a highlight
storyRouter.post(
    '/highlights/:highlightId/stories',
    identifyUser,
    validate({ body: addStoryToHighlightSchema }),
    storyController.addStoryToHighlight
);

// DELETE /api/highlights/:highlightId/stories - Remove a story from a highlight
storyRouter.delete(
    '/highlights/:highlightId/stories',
    identifyUser,
    validate({ body: addStoryToHighlightSchema }),
    storyController.removeStoryFromHighlight
);

// GET /api/highlights - Get all highlights for a user
storyRouter.get(
    '/highlights',
    identifyUser,
    storyController.getUserHighlights
);

// GET /api/highlights/:highlightId - Get a single highlight
storyRouter.get(
    '/highlights/:highlightId',
    identifyUser,
    storyController.getHighlightById
);

// PUT /api/highlights/:highlightId - Update a highlight (rename)
storyRouter.put(
    '/highlights/:highlightId',
    identifyUser,
    validate({ body: updateHighlightSchema }),
    storyController.updateHighlight
);

// DELETE /api/highlights/:highlightId - Delete a highlight
storyRouter.delete(
    '/highlights/:highlightId',
    identifyUser,
    storyController.deleteHighlight
);

// Static routes must precede /:userId so words like "public" and "highlights" are not treated as IDs.
storyRouter.use('/close-friends', closeFriendsRouter);

// GET /api/stories/:userId - Get stories for a specific user
storyRouter.get(
    '/:userId',
    identifyUser,
    validate({ params: storyUserParamsSchema, query: paginationQuerySchema }),
    storyController.getStories
);

module.exports = storyRouter;