import { Router } from "express";
import {
    deleteChat,
    getChats,
    getMessages,
    renameChat,
    sendMessage,
    sendMessageStream,
    togglePinChat,
} from "../controllers/chat.controllers.js";
import { authUser } from "../middleware/auth.middleware.js";
import { messageLimiter } from "../middleware/rateLimit.middleware.js";
import { renameChatValidator, sendMessageValidator } from "../validators/chat.validator.js";

const chatRouter = Router();

chatRouter.post("/message", authUser, messageLimiter, sendMessageValidator, sendMessage);
chatRouter.post("/message/stream", authUser, messageLimiter, sendMessageValidator, sendMessageStream);

chatRouter.get("/", authUser, getChats);
chatRouter.get("/:chatId/messages", authUser, getMessages);

chatRouter.delete("/:chatId", authUser, deleteChat);
chatRouter.patch("/:chatId", authUser, renameChatValidator, renameChat);
chatRouter.patch("/:chatId/pin", authUser, togglePinChat);

export default chatRouter;
