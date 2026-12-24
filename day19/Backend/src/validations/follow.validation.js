const { z } = require('zod');
const { objectIdSchema } = require('./common');

// /api/users/follow/:userId aur /unfollow/:userId ke liye
const userIdParamsSchema = z.object({
    userId: objectIdSchema,
});

// /api/users/follow/accept/:id aur /reject/:id ke liye
const followRequestParamsSchema = z.object({
    id: objectIdSchema,
});

module.exports = { userIdParamsSchema, followRequestParamsSchema };
