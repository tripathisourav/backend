const { z } = require('zod')
const { objectIdSchema } = require('./common')

// Reel ID params schema
const reelIdParamsSchema = z.object({
    reelId: objectIdSchema,
})

// Create reel schema (for future use when adding reel creation endpoint)
const createReelSchema = z.object({
    videoUrl: z.string().url('Invalid video URL'),
    caption: z.string().max(2200, 'Caption must be at most 2200 characters').optional().default(''),
    duration: z.number().min(3).max(90).optional().default(30),
})

module.exports = {
    reelIdParamsSchema,
    createReelSchema,
}