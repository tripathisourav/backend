import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import api, { getErrorMessage } from "../../../lib/api";
import { isTempId } from "../../../lib/id";
import {
    createNewChat,
    deleteChat as deleteChatAction,
    setCurrentChatId,
    setError,
    setLoading,
    setMessages,
} from "../chat.slice";

/** Maps an API message document onto the client message shape. */
function normalizeMessage(message) {
    return {
        id: message._id ?? message.id,
        role: message.role,
        content: message.content ?? "",
        sources: message.sources ?? [],
        followups: message.followups ?? [],
        model: message.model,
        createdAt: message.createdAt,
    };
}

/** Loads a chat's messages, caching them in the slice so re-opens are instant. */
export function useMessages() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { chatId: routeChatId } = useParams();
    const chats = useSelector((state) => state.chat.chats);
    const currentChatId = useSelector((state) => state.chat.currentChatId);
    const streamingChatId = useSelector((state) => state.chat.streamingChatId);

    const getMessages = useCallback(
        async (chatId, { force = false, page = 1, limit = 100 } = {}) => {
            if (!chatId || isTempId(chatId)) return [];

            const cached = chats[chatId];
            if (streamingChatId === chatId) return cached?.messages ?? [];
            if (!force && cached?.loaded) return cached.messages;

            // Deep links (/chat/:id) can load messages before the list arrives.
            if (!cached) dispatch(createNewChat({ chatId, title: "New Chat" }));

            dispatch(setLoading(true));
            try {
                const { data } = await api.get(`/api/chats/${chatId}/messages`, {
                    params: { page, limit },
                });
                const messages = (data?.messages ?? []).map(normalizeMessage);
                dispatch(setMessages({ chatId, messages }));
                return messages;
            } catch (error) {
                if (error.response?.status === 404) {
                    dispatch(deleteChatAction(chatId));
                    if (currentChatId === chatId) dispatch(setCurrentChatId(null));
                    if (routeChatId === chatId || currentChatId === chatId) {
                        navigate("/", { replace: true });
                    }
                    return [];
                }

                dispatch(setError(getErrorMessage(error, "Could not load this conversation.")));
                toast.error(getErrorMessage(error, "Could not load this conversation."));
                return [];
            } finally {
                dispatch(setLoading(false));
            }
        },
        [dispatch, navigate, routeChatId, chats, currentChatId, streamingChatId]
    );

    return { getMessages };
}

export default useMessages;
