const { z } = require('zod');

const userIdParamsSchema = z.object({
    userId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user id'),
});

// Profile edit schema - bio, location, website
const profileEditSchema = z.object({
    bio: z
        .string()
        .trim()
        .max(150, 'Bio must be at most 150 characters')
        .optional(),
    location: z
        .string()
        .trim()
        .max(50, 'Location must be at most 50 characters')
        .optional(),
    website: z
        .string()
        .trim()
        .max(200, 'Website must be at most 200 characters')
        .optional(),
});

const paginationQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(50).optional().default(20),
    cursor: z.string().min(1).optional(),
});

module.exports = { profileEditSchema, userIdParamsSchema, paginationQuerySchema };