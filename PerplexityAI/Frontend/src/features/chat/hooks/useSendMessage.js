import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { createTempId, isTempId } from "../../../lib/id";
import {
    addNewMessage,
    addStreamingMessage,
    appendStreamChunk,
    createNewChat,
    finalizeStreamingMessage,
    remapChatId,
    removeMessage,
    renameChat,
    setCurrentChatId,
    setLoading,
    touchChat,
    updateMessage,
} from "../chat.slice";
import { useStreamingChat } from "./useStreamingChat";

/**
 * Sends a message through the streaming endpoint with an optimistic user
 * bubble and a placeholder AI message that fills in token by token.
 */
export function useSendMessage() {
    const dispatch = useDispatch();
    const { send, stop: stopStream } = useStreamingChat();
    const isStreaming = useSelector((state) => Boolean(state.chat.streamingChatId));

    const sendMessage = useCallback(
        ({ message, chatId = null }) => {
            const content = String(message ?? "").trim();
            if (!content) return null;

            const isNewChat = !chatId || isTempId(chatId);
            const tempChatId = createTempId("chat");
            const optimisticChatId = isNewChat ? tempChatId : chatId;

            if (isNewChat) {
                dispatch(createNewChat({ chatId: tempChatId, title: "New Chat" }));
                dispatch(setCurrentChatId(tempChatId));
            }

            const userMessageId = createTempId("user");
            dispatch(
                addNewMessage({ chatId: optimisticChatId, id: userMessageId, role: "user", content })
            );
            dispatch(setLoading(true));

            let activeChatId = optimisticChatId;
            const aiMessageId = createTempId("ai");
            let placeholderAdded = false;

            const addPlaceholder = () => {
                if (placeholderAdded) return;
                dispatch(
                    addStreamingMessage({
                        chatId: activeChatId,
                        id: aiMessageId,
                        role: "ai",
                        content: "",
                    })
                );
                placeholderAdded = true;
            };

            send({
                message: content,
                chatId: isNewChat ? null : chatId,
                onMeta: (meta) => {
                    const serverChatId = meta?.chatId;
                    if (!serverChatId) return;
                    if (isNewChat) {
                        dispatch(
                            remapChatId({ from: tempChatId, to: serverChatId, title: meta?.title })
                        );
                        activeChatId = serverChatId;
                    }
                    addPlaceholder();
                },
                onTitle: (payload) => {
                    if (payload?.chatId && payload?.title) {
                        dispatch(renameChat({ chatId: payload.chatId, title: payload.title }));
                    }
                },
                onToken: (chunk) => {
                    addPlaceholder();
                    dispatch(
                        appendStreamChunk({ chatId: activeChatId, messageId: aiMessageId, chunk })
                    );
                },
                onSources: (sources) => {
                    dispatch(
                        updateMessage({
                            chatId: activeChatId,
                            messageId: aiMessageId,
                            patch: { sources },
                        })
                    );
                },
                onFollowups: (followups) => {
                    dispatch(
                        updateMessage({
                            chatId: activeChatId,
                            messageId: aiMessageId,
                            patch: { followups },
                        })
                    );
                },
                onDone: () => {
                    dispatch(
                        finalizeStreamingMessage({ chatId: activeChatId, messageId: aiMessageId })
                    );
                    dispatch(touchChat(activeChatId));
                    dispatch(setLoading(false));
                },
                onAbort: () => {
                    dispatch(
                        finalizeStreamingMessage({ chatId: activeChatId, messageId: aiMessageId })
                    );
                    dispatch(touchChat(activeChatId));
                    dispatch(setLoading(false));
                },
                onError: (error) => {
                    dispatch(removeMessage({ chatId: activeChatId, messageId: aiMessageId }));
                    dispatch(
                        updateMessage({
                            chatId: activeChatId,
                            messageId: userMessageId,
                            patch: { failed: true },
                        })
                    );
                    dispatch(setLoading(false));
                    toast.error(error?.message || "Oi could not finish that answer.");
                },
            });

            return { chatId: optimisticChatId, messageId: userMessageId };
        },
        [dispatch, send]
    );

    const stop = useCallback(() => {
        stopStream();
    }, [stopStream]);

    return { sendMessage, stop, isStreaming };
}

export default useSendMessage;
