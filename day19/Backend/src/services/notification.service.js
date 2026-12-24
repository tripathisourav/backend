const notificationModel = require('../models/notification.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');

/**
 * Create a new notification
 */
const createNotification = asyncHandler(async (recipientId, senderId, type, relatedId = null, relatedModel = null) => {
    const notification = await notificationModel.create({
        recipient: recipientId,
        sender: senderId,
        type,
        relatedId,
        relatedModel,
    });

    await notification.populate('sender', 'username profileImage');

    return notification;
});

/**
 * Get notifications for a user with pagination
 */
const getNotifications = asyncHandler(async (userId, page = 1, limit = 20, onlyUnread = false) => {
    const skip = (page - 1) * limit;

    const filter = { recipient: userId };
    if (onlyUnread) {
        filter.isRead = false;
    }

    const [notifications, total] = await Promise.all([
        notificationModel.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('sender', 'username profileImage')
            .lean(),
        notificationModel.countDocuments(filter),
    ]);

    return {
        notifications,
        total,
        page,
        totalPages: Math.ceil(total / limit),
    };
});

/**
 * Mark notification as read
 */
const markAsRead = asyncHandler(async (notificationId, userId) => {
    const notification = await notificationModel.findOne({
        _id: notificationId,
        recipient: userId,
    });

    if (!notification) {
        throw ApiError.notFound('Notification not found');
    }

    notification.isRead = true;
    await notification.save();

    return notification;
});

/**
 * Mark all notifications as read
 */
const markAllAsRead = asyncHandler(async (userId) => {
    await notificationModel.updateMany({ recipient: userId, isRead: false }, { isRead: true });
    return { modifiedCount: 0 }; // Return value indicates how many were modified
});

module.exports = {
    createNotification,
    getNotifications,
    markAsRead,
    markAllAsRead,
};