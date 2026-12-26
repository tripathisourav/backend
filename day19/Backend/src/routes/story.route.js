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
    storyIdParamsSchema,
    highlightIdParamsSchema,
} = require('../validations/story.validation');
const closeFriendsRouter = require('./close-friends.route');
const { paginationQuerySchema } = require('../validations/post.validation');
const multer = require('multer');
const { ApiError } = require('../common/ApiError');
const MAX_STORY_UPLOAD_BYTES = 100 * 1024 * 1024;
const STORY_MEDIA_TYPES = new Set([
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
    'video/mp4', 'video/quicktime', 'video/webm',
]);
const storyUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_STORY_UPLOAD_BYTES, files: 1, fields: 5 },
    fileFilter: (_req, file, callback) => {
        if (!STORY_MEDIA_TYPES.has(file.mimetype)) {
            return callback(ApiError.badRequest('Choose a supported image or video file'));
        }
        callback(null, true);
    },
});

const storyRouter = express.Router();

// POST /api/stories - Create a new story (echo)
// Public: anyone can view, but only authenticated users can create
storyRouter.post(
    '/',
    identifyUser,
    storyUpload.single('media'),
    validate({ body: createStorySchema }),
    storyController.createStory
);

// GET /api/stories/public - Get public stories feed (no auth required for viewing, but identifUser middleware will handle)
storyRouter.get(
    '/public',
    identifyUser,
    validate({ query: paginationQuerySchema }),
    storyController.getPublicStories
);

storyRouter.post(
    '/:storyId/view',
    identifyUser,
    validate({ params: storyIdParamsSchema }),
    storyController.recordStoryView
);

/**
 * GET /api/stories/:storyId/views - Get view records for a story
 * @access Private
 */
storyRouter.get(
    '/:storyId/views',
    identifyUser,
    validate({ params: storyIdParamsSchema }),
    storyController.getStoryViews
);

storyRouter.delete(
    '/:storyId',
    identifyUser,
    validate({ params: storyIdParamsSchema }),
    storyController.deleteStory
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
    validate({ params: highlightIdParamsSchema }),
    validate({ body: addStoryToHighlightSchema }),
    storyController.addStoryToHighlight
);

// DELETE /api/highlights/:highlightId/stories - Remove a story from a highlight
storyRouter.delete(
    '/highlights/:highlightId/stories',
    identifyUser,
    validate({ params: highlightIdParamsSchema }),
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
    validate({ params: highlightIdParamsSchema }),
    storyController.getHighlightById
);

// PUT /api/highlights/:highlightId - Update a highlight (rename)
storyRouter.put(
    '/highlights/:highlightId',
    identifyUser,
    validate({ params: highlightIdParamsSchema }),
    validate({ body: updateHighlightSchema }),
    storyController.updateHighlight
);

// DELETE /api/highlights/:highlightId - Delete a highlight
storyRouter.delete(
    '/highlights/:highlightId',
    identifyUser,
    validate({ params: highlightIdParamsSchema }),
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