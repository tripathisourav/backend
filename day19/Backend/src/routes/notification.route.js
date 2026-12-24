const express = require('express');
const router = express.Router();
const { createNotification, getNotifications, markAsRead, markAllAsRead } = require('../services/notification.service');
const { asyncHandler } = require('../common/asyncHandler');

// GET /api/notifications - Get user's notifications
router.get(
    '/',
    asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const onlyUnread = req.query.onlyUnread === 'true';

        const result = await getNotifications(userId, page, limit, onlyUnread);
        sendSuccess(res, result);
    })
);

// PUT /api/notifications/:id/read - Mark notification as read
router.put(
    '/:id/read',
    asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const notificationId = req.params.id;

        const notification = await markAsRead(notificationId, userId);
        sendSuccess(res, { notification });
    })
);

// PUT /api/notifications/read-all - Mark all as read
router.put(
    '/read-all',
    asyncHandler(async (req, res) => {
        const userId = req.user.id;

        const result = await markAllAsRead(userId);
        sendSuccess(res, result);
    })
);

module.exports = router;