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
    // Media array: 1-10 items with kind, url, and optional metadata
    media: z.array(z.object({
        kind: z.enum(['image', 'carousel', 'reel']).default('image'),
        url: z.string().url('Must be a valid URL'),
        fileId: z.string().optional(),
        width: z.number().int().optional(),
        height: z.number().int().optional(),
        duration: z.number().int().optional(),
        thumbnailUrl: z.string().optional(),
        alt: z.string().optional(),
        transformation: z.string().optional(),
    })).max(10, 'Maximum 10 media items allowed').min(1, 'At least one media item required'),
    // Post type: image, carousel, or reel
    type: z.enum(['image', 'carousel', 'reel']).default('image'),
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
