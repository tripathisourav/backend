const { z } = require('zod');
const { objectIdSchema } = require('./common');

const storyUserParamsSchema = z.object({
    userId: objectIdSchema,
});

const storyIdParamsSchema = z.object({
    storyId: objectIdSchema,
});

const highlightIdParamsSchema = z.object({
    highlightId: objectIdSchema,
});

// Create story schema
const createStorySchema = z.object({
    caption: z.string().trim().max(300, 'Caption must be at most 300 characters').optional(),
    viewPrivacy: z.enum(['public', 'followers', 'close_friends'], {
        message: 'View privacy must be public, followers, or close_friends',
    }).optional(),
});

// Update story schema (partial)
const updateStorySchema = z.object({
    caption: z.string().trim().max(300, 'Caption must be at most 300 characters').optional(),
    isMuted: z.boolean().optional(),
});

// Create highlight schema
const createHighlightSchema = z.object({
    name: z.string().trim().min(1, 'Highlight name cannot be empty').max(50, 'Highlight name must be at most 50 characters'),
});

// Add story to highlight schema
const addStoryToHighlightSchema = z.object({
    storyId: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid story ID format'),
});

// Update highlight schema
const updateHighlightSchema = z.object({
    name: z.string().trim().min(1, 'Highlight name cannot be empty').max(50, 'Highlight name must be at most 50 characters').optional(),
});

module.exports = {
    createStorySchema,
    updateStorySchema,
    createHighlightSchema,
    addStoryToHighlightSchema,
    updateHighlightSchema,
    storyUserParamsSchema,
    storyIdParamsSchema,
    highlightIdParamsSchema,
};