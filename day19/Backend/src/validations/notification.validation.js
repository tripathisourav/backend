const { z } = require('zod');
const { objectIdSchema } = require('./common');

const notificationIdParamsSchema = z.object({
    notificationId: objectIdSchema,
});

const notificationsQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(30).optional().default(20),
    cursor: z.string().trim().min(1).max(500).optional(),
    onlyUnread: z.enum(['true', 'false']).optional().transform((value) => value === 'true'),
});

module.exports = {
    notificationIdParamsSchema,
    notificationsQuerySchema,
};
