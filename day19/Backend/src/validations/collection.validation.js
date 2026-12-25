// Collection validation schemas using Zod
const { z } = require('zod')
const { objectIdSchema } = require('./common')

// Create collection schema
const createCollectionSchema = z.object({
    name: z.string().trim().min(1, 'Collection name is required').max(100, 'Collection name must be at most 100 characters'),
    description: z.string().trim().max(500, 'Description must be at most 500 characters').optional().default(''),
})

// Add post to collection schema
const addPostSchema = z.object({
    postId: objectIdSchema,
})

// Remove post from collection schema
const removePostSchema = z.object({
    postId: objectIdSchema,
})

const collectionIdParamsSchema = z.object({
    collectionId: objectIdSchema,
})

const collectionsQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(30).optional().default(20),
    cursor: z.string().trim().min(1).max(500).optional(),
})

module.exports = {
    createCollectionSchema,
    addPostSchema,
    removePostSchema,
    collectionIdParamsSchema,
    collectionsQuerySchema,
}