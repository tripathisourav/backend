const express = require('express');
const router = express.Router();
const { createMessage, getMessages, getDialogs, deleteMessage } = require('../services/message.service');
const { asyncHandler } = require('../common/asyncHandler');
const { validate } = require('../middlewares/validate.middleware');
const { messageIdSchema, recipientIdSchema, paginationQuerySchema } = require('../validations/message.validation');

// POST /api/messages - Send a new message
router.post(
    '/',
    asyncHandler(async (req, res) => {
        const senderId = req.user.id;
        const { recipientId } = req.validated.body;
        const { content } = req.validated.body;
        const { mediaUrl, mediaType } = req.validated.body;

        const message = await createMessage(senderId, recipientId, content, mediaUrl, mediaType);
        sendSuccess(res, { message }, 201);
    })
);

// GET /api/messages/:recipientId - Get messages with a recipient
router.get(
    '/:recipientId',
    asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const recipientId = req.params.recipientId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        const result = await getMessages(userId, recipientId, page, limit);
        sendSuccess(res, result);
    })
);

// GET /api/messages - Get all conversation dialogs
router.get(
    '/',
    asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        const result = await getDialogs(userId, page, limit);
        sendSuccess(res, result);
    })
);

// DELETE /api/messages/:id - Soft delete a message
router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const messageId = req.params.id;

        const message = await deleteMessage(messageId, userId);
        sendSuccess(res, { message });
    })
);

module.exports = router;