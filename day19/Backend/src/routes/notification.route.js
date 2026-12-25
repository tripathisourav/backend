const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead } = require('../services/notification.service');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const { identifyUser } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
    notificationIdParamsSchema,
    notificationsQuerySchema,
} = require('../validations/notification.validation');

router.get(
    '/',
    identifyUser,
    validate({ query: notificationsQuerySchema }),
    asyncHandler(async (req, res) => {
        const result = await getNotifications(req.user.id, req.validated.query);
        return sendSuccess(
            res,
            { notifications: result.notifications },
            200,
            { nextCursor: result.nextCursor }
        );
    })
);

router.put(
    '/:notificationId/read',
    identifyUser,
    validate({ params: notificationIdParamsSchema }),
    asyncHandler(async (req, res) => {
        const { notificationId } = req.validated.params;
        const notification = await markAsRead(notificationId, req.user.id);
        return sendSuccess(res, { notification });
    })
);

router.put(
    '/read-all',
    identifyUser,
    asyncHandler(async (req, res) => {
        const result = await markAllAsRead(req.user.id);
        return sendSuccess(res, result);
    })
);

module.exports = router;
