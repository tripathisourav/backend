const storyService = require('../services/story.service');
const storyModel = require('../models/story.model');
const userModel = require('../models/user.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { validate } = require('../middlewares/validate.middleware');
const { storyIdParamsSchema } = require('../validations/story.validation');

/**
 * Create a new story (echo)
 */
const createStory = asyncHandler(async (req, res) => {
    const { caption, viewPrivacy } = req.validated.body;
    const story = await storyService.createStory({
        userId: req.user.id,
        file: req.file,
        caption,
        viewPrivacy,
    });

    sendSuccess(res, { story }, 201);
});

/**
 * Get stories for a specific user with pagination
 * If viewer is authenticated, filter based on close friends status
 */
const getStories = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { limit = 10, cursor } = req.validated.query;
    const viewerId = req.user?.id;

    const { stories, nextCursor } = await storyService.getStoriesWithCloseFriends(userId, { limit, cursor, viewerId });

    sendSuccess(res, { stories, nextCursor });
});

/**
 * Get public stories feed (ephemeral, public view privacy)
 */
const getPublicStories = asyncHandler(async (req, res) => {
    const { limit = 10, cursor } = req.validated.query;
    const viewerId = req.user?.id;

    const { stories, nextCursor } = await storyService.getPublicStories({ limit, cursor, viewerId });

    sendSuccess(res, { stories, nextCursor });
});

const recordStoryView = asyncHandler(async (req, res) => {
    const result = await storyService.recordStoryView(req.validated.params.storyId, req.user.id);
    sendSuccess(res, result);
});

/**
 * Get view records for a story - who viewed it and when
 * GET /api/stories/:storyId/views
 * @access Private
 */
const getStoryViews = asyncHandler(async (req, res) => {
    const result = await storyService.getStoryViews(req.validated.params.storyId);
    sendSuccess(res, result);
});

const deleteStory = asyncHandler(async (req, res) => {
    const result = await storyService.deleteStory(req.validated.params.storyId, req.user.id);
    sendSuccess(res, result);
});

/**
 * Create a highlight (saved story collection)
 */
const createHighlight = asyncHandler(async (req, res) => {
    const { name } = req.validated.body;
    const userId = req.user.id;

    // Validate user exists
    const user = await userModel.findById(userId);
    if (!user) {
        throw ApiError.notFound('User not found');
    }

    // Validate name provided
    if (!name || name.trim().length === 0) {
        throw ApiError.badRequest('Highlight name is required');
    }

    // Check if highlight with same name already exists
    const existingHighlight = await storyModel.findOne({
        user: userId,
        isEphemeral: false,
        title: name,
    });

    if (existingHighlight) {
        throw ApiError.badRequest('A highlight with this name already exists');
    }

    // Create highlight document
    const highlight = await storyModel.create({
        user: userId,
        isEphemeral: false,
        title: name,
        storyIds: [],
    });

    sendSuccess(res, { highlight }, 201);
});

/**
 * Add story to a highlight
 */
const addStoryToHighlight = asyncHandler(async (req, res) => {
    const { highlightId } = req.params;
    const { storyId } = req.validated.body;
    const userId = req.user.id;

    // Find the highlight
    const highlight = await storyModel.findOne({ _id: highlightId, isEphemeral: false });
    if (!highlight) {
        throw ApiError.notFound('Highlight not found');
    }

    // Ensure user owns this highlight
    if (highlight.user.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to modify this highlight');
    }

    // Add storyId to storyIds array if not already present
    const story = await storyModel.findOne({
        _id: storyId,
        user: userId,
        isEphemeral: true,
        expiresAt: { $gt: new Date() },
    });
    if (!story) {
        throw ApiError.notFound('Active story not found');
    }

    if (!highlight.storyIds.some((id) => String(id) === String(storyId))) {
        highlight.storyIds.push(storyId);
        await highlight.save();
    }

    sendSuccess(res, { highlight });
});

/**
 * Remove story from a highlight
 */
const removeStoryFromHighlight = asyncHandler(async (req, res) => {
    const { highlightId } = req.params;
    const { storyId } = req.validated.body;
    const userId = req.user.id;

    // Find the highlight
    const highlight = await storyModel.findOne({ _id: highlightId, isEphemeral: false });
    if (!highlight) {
        throw ApiError.notFound('Highlight not found');
    }

    // Ensure user owns this highlight
    if (highlight.user.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to modify this highlight');
    }

    // Remove storyId from storyIds array
    highlight.storyIds = highlight.storyIds.filter(id => id.toString() !== storyId);
    await highlight.save();

    sendSuccess(res, { highlight });
});

/**
 * Get all highlights for a user
 */
const getUserHighlights = asyncHandler(async (req, res) => {
    const highlights = await storyModel.getHighlights(req.user.id);

    sendSuccess(res, { highlights });
});

/**
 * Get a single highlight by ID
 */
const getHighlightById = asyncHandler(async (req, res) => {
    const { highlightId } = req.params;

    const highlight = await storyModel.findOne({
        _id: highlightId,
        user: req.user.id,
        isEphemeral: false,
    }).populate({
        path: 'storyIds',
        match: { isEphemeral: true, expiresAt: { $gt: new Date() } },
        select: 'mediaUrl mediaType caption expiresAt',
    });
    if (!highlight) {
        throw ApiError.notFound('Highlight not found');
    }

    sendSuccess(res, { highlight });
});

/**
 * Update a highlight (rename)
 */
const updateHighlight = asyncHandler(async (req, res) => {
    const { highlightId } = req.params;
    const { name } = req.validated.body;
    const userId = req.user.id;

    // Find the highlight
    const highlight = await storyModel.findOne({ _id: highlightId, isEphemeral: false });
    if (!highlight) {
        throw ApiError.notFound('Highlight not found');
    }

    // Ensure user owns this highlight
    if (highlight.user.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to modify this highlight');
    }

    if (name) {
        highlight.title = name;
        await highlight.save();
    }

    sendSuccess(res, { highlight });
});

/**
 * Delete a highlight (remove it, but keep the stories)
 */
const deleteHighlight = asyncHandler(async (req, res) => {
    const { highlightId } = req.params;
    const userId = req.user.id;

    // Find the highlight
    const highlight = await storyModel.findOne({ _id: highlightId, isEphemeral: false });
    if (!highlight) {
        throw ApiError.notFound('Highlight not found');
    }

    // Ensure user owns this highlight
    if (highlight.user.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to delete this highlight');
    }

    // Just delete the highlight document (stories remain)
    await storyModel.findByIdAndDelete(highlightId);

    sendSuccess(res, { success: true });
});

module.exports = {
    createStory,
    getStories,
    getPublicStories,
    recordStoryView,
    getStoryViews,
    deleteStory,
    createHighlight,
    addStoryToHighlight,
    removeStoryFromHighlight,
    getUserHighlights,
    getHighlightById,
    updateHighlight,
    deleteHighlight,
};