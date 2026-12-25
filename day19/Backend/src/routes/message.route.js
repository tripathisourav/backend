const express = require('express');
const router = express.Router();
const { createMessage, getMessages, getDialogs, deleteMessage } = require('../services/message.service');
const { asyncHandler } = require('../common/asyncHandler');
const { validate } = require('../middlewares/validate.middleware');
const { identifyUser } = require('../middlewares/auth.middleware');
const { sendSuccess } = require('../common/response');
const {
    messageBodySchema,
    messageIdParamsSchema,
    recipientIdParamsSchema,
    paginationQuerySchema,
} = require('../validations/message.validation');

// POST /api/messages - Send a new message
router.post(
    '/',
    identifyUser,
    validate({ body: messageBodySchema }),
    asyncHandler(async (req, res) => {
        const senderId = req.user.id;
        const { recipientId, content, mediaUrl, mediaType } = req.validated.body;

        const message = await createMessage(senderId, recipientId, content, mediaUrl, mediaType);
        sendSuccess(res, { message }, 201);
    })
);

// GET /api/messages/:recipientId - Get messages with a recipient
router.get(
    '/:recipientId',
    identifyUser,
    validate({ params: recipientIdParamsSchema, query: paginationQuerySchema }),
    asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const { recipientId } = req.validated.params;
        const { limit, cursor } = req.validated.query;

        const result = await getMessages(userId, recipientId, { limit, cursor });
        sendSuccess(res, result);
    })
);

// GET /api/messages - Get all conversation dialogs
router.get(
    '/',
    identifyUser,
    validate({ query: paginationQuerySchema }),
    asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const { limit, cursor } = req.validated.query;

        const result = await getDialogs(userId, { limit, cursor });
        sendSuccess(res, result);
    })
);

// DELETE /api/messages/:id - Soft delete a message
router.delete(
    '/:messageId',
    identifyUser,
    validate({ params: messageIdParamsSchema }),
    asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const { messageId } = req.validated.params;

        const message = await deleteMessage(messageId, userId);
        sendSuccess(res, { message });
    })
);

module.exports = router;