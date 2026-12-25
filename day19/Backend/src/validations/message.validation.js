const { z } = require('zod');

const recipientIdSchema = z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid recipient id');

const recipientIdParamsSchema = z.object({
    recipientId: recipientIdSchema,
});

const messageBodySchema = z.object({
    recipientId: recipientIdSchema,
    content: z
        .string({ message: 'Message content must be text' })
        .trim()
        .max(2000, 'Message must be at most 2000 characters')
        .optional()
        .default(''),
    mediaUrl: z.string().trim().optional().default(''),
    mediaType: z
        .enum(['image', 'video', 'none'], 'Invalid media type')
        .default('none'),
});

const messageIdParamsSchema = z.object({
    messageId: recipientIdSchema,
});

const paginationQuerySchema = z.object({
    limit: z.coerce
        .number({ message: 'Limit must be a number' })
        .int('Limit must be a whole number')
        .min(1, 'Limit must be at least 1')
        .max(50, 'Limit can be at most 50')
        .optional()
        .default(20),
    cursor: z.string().trim().min(1, 'Cursor cannot be empty').max(500, 'Cursor is too long').optional(),
});

module.exports = {
    recipientIdSchema,
    recipientIdParamsSchema,
    messageBodySchema,
    messageIdParamsSchema,
    paginationQuerySchema,
};