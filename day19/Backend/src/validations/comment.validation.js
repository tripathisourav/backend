const { z } = require('zod');
const { objectIdSchema } = require('./common');

const commentIdParamsSchema = z.object({
    commentId: objectIdSchema,
});

// Create comment schema
const createCommentSchema = z.object({
    content: z
        .string({ message: 'Comment content is required' })
        .trim()
        .min(1, 'Comment cannot be empty')
        .max(2200, 'Comment must be at most 2200 characters'),
});

// Get comments query schema
const getCommentsSchema = z.object({
    limit: z.coerce
        .number({ message: 'Limit must be a number' })
        .int('Limit must be a whole number')
        .min(1, 'Limit must be at least 1')
        .max(50, 'Limit can be at most 50')
        .optional()
        .default(10),
    cursor: z.string().trim().optional(),
    onlyRepliesTo: objectIdSchema.optional(),
});

// Comment like (no body needed, just commentId param)
module.exports = { createCommentSchema, getCommentsSchema, commentIdParamsSchema };