const { z } = require('zod');
const { objectIdSchema } = require('./common');

const postIdParamsSchema = z.object({
    postId: objectIdSchema,
});

// Multipart form se caption string aata hai (ya missing ho sakta hai).
const createPostBodySchema = z.object({
    caption: z
        .string({ message: 'Caption must be text' })
        .trim()
        .max(2200, 'Caption must be at most 2200 characters')
        .optional()
        .default(''),
});

// Cursor pagination ke query params. Max limit 30 (section 3).
const paginationQuerySchema = z.object({
    limit: z.coerce
        .number({ message: 'Limit must be a number' })
        .int('Limit must be a whole number')
        .min(1, 'Limit must be at least 1')
        .max(30, 'Limit can be at most 30')
        .optional()
        .default(20),
    cursor: z.string().trim().min(1, 'Cursor cannot be empty').max(500, 'Cursor is too long').optional(),
});

const feedQuerySchema = paginationQuerySchema.extend({
    mode: z.enum(['following', 'for-you']).optional().default('following'),
});

module.exports = { postIdParamsSchema, createPostBodySchema, paginationQuerySchema, feedQuerySchema };
