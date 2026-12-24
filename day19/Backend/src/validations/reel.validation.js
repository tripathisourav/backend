const { z } = require('zod')
const mongoose = require('mongoose')

// Reel ID params schema
const reelIdParamsSchema = z.object({
    reelId: z.string().refine((val) => mongoose.isValidObjectId(val), 'Invalid reel ID'),
})

// Create reel schema (for future use when adding reel creation endpoint)
const createReelSchema = z.object({
    videoUrl: z.string().url('Invalid video URL'),
    caption: z.string().optional().max(2200, 'Caption must be at most 2200 characters'),
    duration: z.number().optional().default(30),
})

module.exports = {
    reelIdParamsSchema,
    createReelSchema,
}