const messageModel = require('../models/message.model');
const userModel = require('../models/user.model');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');

/**
 * Create a new message
 */
const createMessage = asyncHandler(async (senderId, recipientId, content, mediaUrl, mediaType) => {
    // Validate recipient exists
    const recipient = await userModel.findById(recipientId);
    if (!recipient) {
        throw ApiError.notFound('Recipient not found');
    }

    // Check if user can message recipient (membership check)
    // If recipient's whoCanMessage is 'followers', sender must be a follower
    // If recipient's whoCanMessage is 'following', sender must be followed
    // If recipient's whoCanMessage is 'none', cannot message
    const recipientUser = recipient;
    const senderCanMessage = await checkMessagePermission(senderId, recipientId);

    if (!senderCanMessage) {
        throw ApiError.forbidden('You are not allowed to send messages to this user');
    }

    const message = await messageModel.create({
        sender: senderId,
        recipient: recipientId,
        content,
        mediaUrl,
        mediaType: mediaType || 'none',
    });

    await message.populate('sender', 'username profileImage');
    await message.populate('recipient', 'username profileImage');

    return message;
});

/**
 * Check if sender can message recipient based on privacy settings
 */
async function checkMessagePermission(senderId, recipientId) {
    const recipient = await userModel.findById(recipientId).select('settings.whoCanMessage');
    if (!recipient) return false;

    const whoCanMessage = recipient.settings.whoCanMessage;

    // 'everyone' - anyone can message
    if (whoCanMessage === 'everyone') return true;

    // 'none' - no one can message
    if (whoCanMessage === 'none') return false;

    // Check if sender is following recipient (we'll check a follows relationship)
    // For now, we'll check if there's a follow relationship
    // In a full implementation, you'd have a follows model
    if (whoCanMessage === 'followers') {
        // Check if sender follows recipient
        // This is a simplified check - in production, use a proper follows model
        const follows = await global.followModel?.findOne({
            follower: senderId,
            following: recipientId,
        });
        return !!follows;
    }

    if (whoCanMessage === 'following') {
        // Check if sender is followed by recipient
        const follows = await global.followModel?.findOne({
            follower: recipientId,
            following: senderId,
        });
        return !!follows;
    }

    return false;
}

/**
 * Get messages between two users with pagination
 */
const getMessages = asyncHandler(async (userId, recipientId, page = 1, limit = 20) => {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
        messageModel.find({
            $or: [
                { sender: userId, recipient: recipientId },
                { sender: recipientId, recipient: userId },
            ],
            isDeleted: false,
        })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('sender', 'username profileImage')
            .populate('recipient', 'username profileImage')
            .lean(),
        messageModel.countDocuments({
            $or: [
                { sender: userId, recipient: recipientId },
                { sender: recipientId, recipient: userId },
            ],
            isDeleted: false,
        }),
    ]);

    return {
        messages,
        total,
        page,
        totalPages: Math.ceil(total / limit),
    };
});

/**
 * Get conversation dialogs for a user
 */
const getDialogs = asyncHandler(async (userId, page = 1, limit = 20) => {
    const skip = (page - 1) * limit;

    // Get unique conversation partners
    const dialogs = await messageModel.aggregate([
        {
            $match: {
                $or: [
                    { sender: userId },
                    { recipient: userId },
                ],
                isDeleted: false,
            },
        },
        {
            $sort: { createdAt: -1 },
        },
        {
            $group: {
                _id: {
                    $cond: {
                        if: { $eq: ['$sender', userId] },
                        then: '$recipient',
                        else: '$sender',
                    },
                },
                lastMessage: { $first: '$$ROOT' },
                preview: {
                    $cond: {
                        if: { $eq: ['$sender', userId] },
                            then: '$recipientContent',
                            else: '$content',
                        },
                    },
                },
            },
        },
        {
            $project: {
                _id: 0,
                partnerId: '$_id',
                lastMessage: {
                    content: '$lastMessage.content',
                    createdAt: '$lastMessage.createdAt',
                    sender: '$lastMessage.sender',
                },
                preview: 1,
                unreadCount: {
                    $sum: {
                        $cond: [
                            {
                                $and: [
                                    { $eq: ['$lastMessage.recipient', userId] },
                                    { $eq: ['$lastMessage.isRead', false] },
                                ],
                            },
                            1,
                            0,
                        ],
                    },
                },
            },
        },
        { $skip: skip },
        { $limit: limit },
    ]);

    // Populate partner info
    const populatedDialogs = await userModel.populate(dialogs, {
        path: 'partnerId',
        select: 'username profileImage',
    });

    return {
        dialogs: populatedDialogs,
        skip,
    };
});

/**
 * Soft delete a message
 */
const deleteMessage = asyncHandler(async (messageId, userId) => {
    const message = await messageModel.findById(messageId);
    if (!message) {
        throw ApiError.notFound('Message not found');
    }

    // Only recipient can mark as deleted for their view, or sender can soft delete
    // For sender: soft delete their copy
    // For recipient: soft delete their copy (marks as deleted for them)
    if (message.recipient.toString() !== userId && message.sender.toString() !== userId) {
        throw ApiError.forbidden('Not authorized to delete this message');
    }

    message.isDeleted = true;
    message.content = '[deleted]';
    await message.save();

    return message;
});

module.exports = {
    createMessage,
    getMessages,
    getDialogs,
    deleteMessage,
    checkMessagePermission,
};