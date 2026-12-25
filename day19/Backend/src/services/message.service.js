const mongoose = require('mongoose');
const messageModel = require('../models/message.model');
const userModel = require('../models/user.model');
const followModel = require('../models/follow.model');
const { ApiError } = require('../common/ApiError');
const { decodeCursor, encodeCursor } = require('../utils/cursor');
const { hasBlockBetween, getBlockedUserIds } = require('./privacy.service');

async function checkMessagePermission(senderId, recipientId) {
    if (await hasBlockBetween(senderId, recipientId)) return false;

    const recipient = await userModel.findById(recipientId).select('settings.whoCanMessage').lean();
    if (!recipient) return false;

    const policy = recipient.settings?.whoCanMessage || 'everyone';
    if (policy === 'everyone') return true;
    if (policy === 'none') return false;

    const direction = policy === 'followers'
        ? { follower: senderId, following: recipientId }
        : { follower: recipientId, following: senderId };

    return Boolean(await followModel.exists({ ...direction, status: 'accepted' }));
}

async function createMessage(senderId, recipientId, content, mediaUrl = '', mediaType = 'none') {
    if (String(senderId) === String(recipientId)) {
        throw ApiError.badRequest('You cannot message yourself');
    }

    if (!(await userModel.exists({ _id: recipientId }))) {
        throw ApiError.notFound('Recipient not found');
    }

    if (!(await checkMessagePermission(senderId, recipientId))) {
        throw ApiError.forbidden('You are not allowed to send messages to this user');
    }

    const message = await messageModel.create({
        sender: senderId,
        recipient: recipientId,
        content,
        mediaUrl,
        mediaType,
    });

    return message.populate([
        { path: 'sender', select: 'username avatar' },
        { path: 'recipient', select: 'username avatar' },
    ]);
}

async function getMessages(userId, recipientId, { limit = 20, cursor } = {}) {
    if (await hasBlockBetween(userId, recipientId)) {
        throw ApiError.notFound('Conversation not found');
    }

    const participants = {
        $or: [
            { sender: userId, recipient: recipientId },
            { sender: recipientId, recipient: userId },
        ],
    };
    const query = { ...participants, isDeleted: false };

    if (cursor) {
        const decoded = decodeCursor(cursor);
        query.$and = [{
            $or: [
                { createdAt: { $lt: decoded.createdAt } },
                { createdAt: decoded.createdAt, _id: { $lt: decoded._id } },
            ],
        }];
    }

    const docs = await messageModel.find(query)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .populate('sender', 'username avatar')
        .populate('recipient', 'username avatar')
        .lean();

    const hasMore = docs.length > limit;
    const messages = hasMore ? docs.slice(0, limit) : docs;
    const lastMessage = messages[messages.length - 1];

    return {
        messages,
        nextCursor: hasMore && lastMessage ? encodeCursor(lastMessage) : null,
    };
}

async function getDialogs(userId, { limit = 20, cursor } = {}) {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const match = {
        $or: [{ sender: userObjectId }, { recipient: userObjectId }],
        isDeleted: false,
    };
    const blockedUserIds = await getBlockedUserIds(userId);
    if (blockedUserIds.length) {
        match.$and = [
            { sender: { $nin: blockedUserIds } },
            { recipient: { $nin: blockedUserIds } },
        ];
    }

    if (cursor) {
        const decoded = decodeCursor(cursor);
        match.$and = [...(match.$and || []), {
            $or: [
                { createdAt: { $lt: decoded.createdAt } },
                { createdAt: decoded.createdAt, _id: { $lt: decoded._id } },
            ],
        }];
    }

    const results = await messageModel.aggregate([
        { $match: match },
        { $sort: { createdAt: -1, _id: -1 } },
        {
            $group: {
                _id: {
                    $cond: [
                        { $eq: ['$sender', userObjectId] },
                        '$recipient',
                        '$sender',
                    ],
                },
                lastMessage: { $first: '$$ROOT' },
                unreadCount: {
                    $sum: {
                        $cond: [
                            {
                                $and: [
                                    { $eq: ['$recipient', userObjectId] },
                                    { $eq: ['$isRead', false] },
                                ],
                            },
                            1,
                            0,
                        ],
                    },
                },
            },
        },
        { $sort: { 'lastMessage.createdAt': -1, 'lastMessage._id': -1 } },
        { $limit: limit + 1 },
    ]);

    const hasMore = results.length > limit;
    const dialogs = hasMore ? results.slice(0, limit) : results;
    const lastDialog = dialogs[dialogs.length - 1];
    const populatedDialogs = await userModel.populate(dialogs, {
        path: '_id',
        select: 'username avatar',
    });

    return {
        dialogs: populatedDialogs.map((dialog) => ({
            partner: dialog._id,
            lastMessage: dialog.lastMessage,
            unreadCount: dialog.unreadCount,
        })),
        nextCursor: hasMore && lastDialog?.lastMessage
            ? encodeCursor(lastDialog.lastMessage)
            : null,
    };
}

async function deleteMessage(messageId, userId) {
    const message = await messageModel.findById(messageId);
    if (!message) {
        throw ApiError.notFound('Message not found');
    }

    if (String(message.sender) !== String(userId)) {
        throw ApiError.forbidden('Only the sender can unsend this message');
    }

    if (!message.isDeleted) {
        message.isDeleted = true;
        message.content = '';
        message.mediaUrl = '';
        await message.save();
    }

    return message;
}

module.exports = {
    createMessage,
    getMessages,
    getDialogs,
    deleteMessage,
    checkMessagePermission,
};
