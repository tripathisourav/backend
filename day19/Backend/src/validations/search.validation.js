const { z } = require('zod');

// Search users schema
const searchUserSchema = z.object({
    query: z
        .string({ message: 'Search query is required' })
        .trim()
        .min(1, 'Search query cannot be empty')
        .max(50, 'Search query must be at most 50 characters'),
});

// Search posts schema
const searchPostsSchema = z.object({
    query: z
        .string({ message: 'Search query is required' })
        .trim()
        .min(1, 'Search query cannot be empty')
        .max(100, 'Search query must be at most 100 characters'),
    type: z.enum(['all', 'users', 'posts', 'tags', 'collections'], {
        message: 'Type must be all, users, posts, tags, or collections',
    }).optional(),
    limit: z.coerce
        .number({ message: 'Limit must be a number' })
        .int('Limit must be a whole number')
        .min(1, 'Limit must be at least 1')
        .max(30, 'Limit can be at most 30')
        .optional()
        .default(10),
});

// Trending tags - no body params needed, just query optional
const trendingTagsSchema = z.object({
    limit: z.coerce
        .number({ message: 'Limit must be a number' })
        .int('Limit must be a whole number')
        .min(1, 'Limit must be at least 1')
        .max(20, 'Limit can be at most 20')
        .optional()
        .default(10),
});

const recentSearchBodySchema = z.object({
    query: z.string().trim().min(1).max(100),
    type: z.enum(['all', 'users', 'posts', 'tags', 'collections']).optional().default('all'),
});

module.exports = {
    searchUserSchema,
    searchPostsSchema,
    trendingTagsSchema,
    recentSearchBodySchema,
};