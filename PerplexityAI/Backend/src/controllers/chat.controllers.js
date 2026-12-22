import chatModel from "../models/chat.model.js";
import messageModel from "../models/message.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { createSseWriter } from "../utils/sse.js";
import {
    ANSWER_MODEL_NAME,
    generateResponse,
    isCurrentDateQuestion,
    streamAnswer,
    getModelById,
    getDefaultAvailableModelId,
} from "../services/ai/chat.service.js";
import { generateChatTitle } from "../services/ai/title.service.js";
import { generateFollowups } from "../services/ai/followup.service.js";

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function readPagination(query, defaultLimit = 20) {
    const page = Math.max(1, Number.parseInt(query?.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(query?.limit, 10) || defaultLimit));
    return { page, limit, skip: (page - 1) * limit };
}

function toPlainMessages(messages) {
    return messages.map((message) => ({
        role: message.role,
        content: message.content,
    }));
}

async function touchChat(chatId) {
    await chatModel.updateOne({ _id: chatId }, { $currentDate: { updatedAt: true } });
}

/**
 * Resolves the chat for an incoming message, creating one when needed.
 * Always scopes lookups to the authenticated user.
 */
async function resolveChat({ chatId, userId, message }) {
    if (chatId) {
        const chat = await chatModel.findOne({ _id: chatId, user: userId });
        if (!chat) throw ApiError.notFound("Chat not found");
        return { chat, title: chat.title, isNewChat: false };
    }

    const title = await generateChatTitle(message);
    const chat = await chatModel.create({ user: userId, title });
    return { chat, title, isNewChat: true };
}

/** POST /api/chats/message — non-streaming fallback. */
export const sendMessage = asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const content = String(req.body?.message ?? "").trim();
    if (!content) throw ApiError.badRequest("Message is required");

    const modelId = req.body?.model || getDefaultAvailableModelId();
    const modelEntry = getModelById(modelId);
    if (!modelEntry || !modelEntry.available) {
        throw ApiError.badRequest(`Model "${modelId}" is not available. Choose one from GET /api/models`);
    }

    const requestedChatId = req.body?.chatId || req.body?.chat;
    const { chat, title } = await resolveChat({ chatId: requestedChatId, userId, message: content });

    const userMsg = await messageModel.create({
        chat: chat._id,
        content,
        role: "user",
    });

    const history = await messageModel.find({ chat: chat._id }).sort({ createdAt: 1 });
    const { text: answer, sources, model } = await generateResponse(toPlainMessages(history), { modelId });

    const followups = await generateFollowups(answer);

    const aiMsg = await messageModel.create({
        chat: chat._id,
        content: answer,
        role: "ai",
        model,
        sources,
    });

    // Remember the model used for this chat
    await chatModel.updateOne({ _id: chat._id }, { $set: { model: modelId } });

    await touchChat(chat._id);

    res.status(201).json({
        success: true,
        message: "Message sent successfully",
        title,
        chat,
        userMsg,
        aiMsg,
    });
});

/** POST /api/chats/message/stream — SSE answer stream. */
export const sendMessageStream = asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const content = String(req.body?.message ?? "").trim();
    if (!content) throw ApiError.badRequest("Message is required");
    const isDateQuestion = isCurrentDateQuestion(content);

    const modelId = req.body?.model || getDefaultAvailableModelId();
    const modelEntry = getModelById(modelId);
    if (!modelEntry || !modelEntry.available) {
        // Return JSON error BEFORE opening SSE stream
        res.status(400).json({
            success: false,
            message: `Model "${modelId}" is not available. Choose one from GET /api/models`,
        });
        return;
    }

    const requestedChatId = req.body?.chatId || req.body?.chat;
    let chat, title, isNewChat = false;

    if (requestedChatId) {
        chat = await chatModel.findOne({ _id: requestedChatId, user: userId });
        if (!chat) throw ApiError.notFound("Chat not found");
        title = chat.title;
    } else {
        chat = await chatModel.create({ user: userId });
        title = isDateQuestion ? "Today's date" : chat.title;
        isNewChat = true;
        if (isDateQuestion) {
            await chatModel.updateOne({ _id: chat._id }, { $set: { title } });
        }
    }

    const userMsg = await messageModel.create({
        chat: chat._id,
        content,
        role: "user",
    });

    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    const controller = new AbortController();
    let responseTimedOut = false;
    const responseTimeout = setTimeout(() => {
        responseTimedOut = true;
        controller.abort(new Error("OI took too long to answer. Please try again."));
    }, 60_000);
    responseTimeout.unref?.();
    const heartbeat = setInterval(() => {
        if (!res.writableEnded) res.write(": ping\n\n");
    }, 15000);

    res.on("close", () => {
        if (!res.writableEnded) controller.abort();
    });

    const emit = createSseWriter(res);

    try {
        emit("meta", { chatId: chat._id, title, isNewChat, userMessageId: userMsg._id, modelId });

        let titlePromise = null;
        if (isNewChat && !isDateQuestion) {
            titlePromise = generateChatTitle(content)
                .then(async (generatedTitle) => {
                    await chatModel.updateOne({ _id: chat._id }, { $set: { title: generatedTitle } });
                    emit("title", { chatId: chat._id, title: generatedTitle });
                    return generatedTitle;
                })
                .catch((error) => {
                    console.error("Title generation failed:", error.message);
                    return title;
                });
        }

        const history = await messageModel.find({ chat: chat._id }).sort({ createdAt: 1 });

        const { text, sources, model } = await streamAnswer({
            messages: toPlainMessages(history),
            emit,
            signal: controller.signal,
            modelId,
        });

        const answer = text || "I couldn't generate an answer for that. Please try again.";

        const aiMsg = await messageModel.create({
            chat: chat._id,
            content: answer,
            role: "ai",
            model,
            sources,
        });

        // Remember the model used for this chat
        await chatModel.updateOne({ _id: chat._id }, { $set: { model: modelId } });

        await touchChat(chat._id);

        emit("sources", { messageId: aiMsg._id, sources });

        if (!controller.signal.aborted && !isDateQuestion) {
            const followups = await generateFollowups(answer);
            emit("followups", { messageId: aiMsg._id, followups });
        }

        if (titlePromise) await titlePromise;

        emit("done", { messageId: aiMsg._id, userMessageId: userMsg._id, chatId: chat._id, modelId });
    } catch (error) {
        console.error("Streaming failed:", error);
        emit("error", {
            message: responseTimedOut
                ? "OI took too long to answer. Please try again."
                : error.message || "Streaming failed",
        });
    } finally {
        clearTimeout(responseTimeout);
        clearInterval(heartbeat);
        if (!res.writableEnded) res.end();
    }
});

/** GET /api/chats?q=&page=&limit= */
export const getChats = asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const { page, limit, skip } = readPagination(req.query, 50);
    const q = String(req.query?.q ?? "").trim();

    const filter = { user: userId };
    if (q) filter.title = { $regex: escapeRegex(q), $options: "i" };

    const [chats, total] = await Promise.all([
        chatModel
            .find(filter)
            .sort({ pinned: -1, updatedAt: -1 })
            .skip(skip)
            .limit(limit),
        chatModel.countDocuments(filter),
    ]);

    res.status(200).json({
        success: true,
        message: "Chats retrieved successfully",
        chats,
        pagination: {
            page,
            limit,
            total,
            hasMore: skip + chats.length < total,
        },
    });
});

/** GET /api/chats/:chatId/messages?page=&limit= */
export const getMessages = asyncHandler(async (req, res) => {
    const { chatId } = req.params;
    const { page, limit, skip } = readPagination(req.query, 100);

    const chat = await chatModel.findOne({ _id: chatId, user: req.user.userId });
    if (!chat) throw ApiError.notFound("Chat not found");

    const [messages, total] = await Promise.all([
        messageModel
            .find({ chat: chatId })
            .sort({ createdAt: 1 })
            .skip(skip)
            .limit(limit),
        messageModel.countDocuments({ chat: chatId }),
    ]);

    res.status(200).json({
        success: true,
        message: "Messages retrieved successfully",
        messages,
        pagination: {
            page,
            limit,
            total,
            hasMore: skip + messages.length < total,
        },
    });
});

/** DELETE /api/chats/:chatId */
export const deleteChat = asyncHandler(async (req, res) => {
    const { chatId } = req.params;

    const chat = await chatModel.findOneAndDelete({
        _id: chatId,
        user: req.user.userId,
    });

    if (!chat) throw ApiError.notFound("Chat not found");

    await messageModel.deleteMany({ chat: chatId });

    res.status(200).json({
        success: true,
        message: "Chat deleted successfully",
        chatId,
    });
});

/** PATCH /api/chats/:chatId */
export const renameChat = asyncHandler(async (req, res) => {
    const { chatId } = req.params;
    const title = String(req.body?.title ?? "").trim();

    const chat = await chatModel.findOneAndUpdate(
        { _id: chatId, user: req.user.userId },
        { $set: { title } },
        { new: true, runValidators: true }
    );

    if (!chat) throw ApiError.notFound("Chat not found");

    res.status(200).json({
        success: true,
        message: "Chat renamed successfully",
        chat,
    });
});

/** PATCH /api/chats/:chatId/pin */
export const togglePinChat = asyncHandler(async (req, res) => {
    const { chatId } = req.params;

    const chat = await chatModel.findOne({ _id: chatId, user: req.user.userId });
    if (!chat) throw ApiError.notFound("Chat not found");

    chat.pinned = !chat.pinned;
    await chat.save();

    res.status(200).json({
        success: true,
        message: chat.pinned ? "Chat pinned" : "Chat unpinned",
        chat,
    });
});
