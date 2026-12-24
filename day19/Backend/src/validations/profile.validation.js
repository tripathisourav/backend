const { z } = require('zod');

// Profile edit schema - bio, location, website
const profileEditSchema = z.object({
    bio: z
        .string()
        .trim()
        .max(150, 'Bio must be at most 150 characters')
        .optional()
        .default(''),
    location: z
        .string()
        .trim()
        .max(50, 'Location must be at most 50 characters')
        .optional()
        .default(''),
    website: z
        .string()
        .trim()
        .max(200, 'Website must be at most 200 characters')
        .optional()
        .default(''),
});

// Profile view schema - for query params if needed
const profileViewSchema = z.object({
    userId: z
        .string()
        .trim()
        .regex(/^[0-9a-fA-F]{24}$/, 'Invalid user id')
        .optional(),
});

module.exports = { profileEditSchema, profileViewSchema };