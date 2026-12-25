const notificationModel = require('../models/notification.model');
const { ApiError } = require('../common/ApiError');
const { decodeCursor, encodeCursor } = require('../utils/cursor');
const { getBlockedUserIds, hasBlockBetween } = require('./privacy.service');

async function createNotification(recipientId, senderId, type, relatedId = null, relatedModel = null) {
    if (String(recipientId) !== String(senderId) && await hasBlockBetween(recipientId, senderId)) {
        return null;
    }

    const notification = await notificationModel.create({
        recipient: recipientId,
        sender: senderId,
        type,
        relatedId,
        relatedModel,
    });

    return notification.populate('sender', 'username avatar');
}

async function getNotifications(userId, { limit = 20, cursor, onlyUnread = false } = {}) {
    const blockedUserIds = await getBlockedUserIds(userId);
    const filter = { recipient: userId, sender: { $nin: blockedUserIds } };
    if (onlyUnread) filter.isRead = false;

    if (cursor) {
        const decoded = decodeCursor(cursor);
        filter.$and = [{
            $or: [
                { createdAt: { $lt: decoded.createdAt } },
                { createdAt: decoded.createdAt, _id: { $lt: decoded._id } },
            ],
        }];
    }

    const docs = await notificationModel.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .populate('sender', 'username avatar')
        .lean();

    const hasMore = docs.length > limit;
    const notifications = hasMore ? docs.slice(0, limit) : docs;
    const lastNotification = notifications[notifications.length - 1];

    return {
        notifications,
        nextCursor: hasMore && lastNotification ? encodeCursor(lastNotification) : null,
    };
}

async function markAsRead(notificationId, userId) {
    const notification = await notificationModel.findOneAndUpdate(
        { _id: notificationId, recipient: userId },
        { $set: { isRead: true } },
        { returnDocument: 'after' }
    );

    if (!notification) {
        throw ApiError.notFound('Notification not found');
    }

    return notification;
}

async function markAllAsRead(userId) {
    const result = await notificationModel.updateMany(
        { recipient: userId, isRead: false },
        { $set: { isRead: true } }
    );
    return { modifiedCount: result.modifiedCount };
}

module.exports = {
    createNotification,
    getNotifications,
    markAsRead,
    markAllAsRead,
};
