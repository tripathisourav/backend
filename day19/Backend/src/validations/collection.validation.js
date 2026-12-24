// Collection validation schemas using Zod
const { z } = require('zod')
const mongoose = require('mongoose')

// Create collection schema
const createCollectionSchema = z.object({
    name: z.string().min(1, 'Collection name is required').max(100, 'Collection name must be at most 100 characters'),
    description: z.string().optional().max(500, 'Description must be at most 500 characters'),
})

// Add post to collection schema
const addPostSchema = z.object({
    postId: z.string().refine((val) => mongoose.isValidObjectId(val), 'Invalid post ID'),
})

// Remove post from collection schema
const removePostSchema = z.object({
    postId: z.string().refine((val) => mongoose.isValidObjectId(val), 'Invalid post ID'),
})

module.exports = {
    createCollectionSchema,
    addPostSchema,
    removePostSchema,
}