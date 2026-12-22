import { createElement } from "react";
import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import api, { getErrorMessage } from "../../../lib/api";
import {
    deleteChat as deleteChatAction,
    mergeChats,
    renameChat as renameChatAction,
    setChats,
    setPagination,
    setSearchQuery,
    togglePinChat as togglePinChatAction,
} from "../chat.slice";

const PAGE_SIZE = 50;

/** Chat list CRUD: fetch (paged + search), delete, rename, pin. */
export function useChatList() {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);

    const getChats = useCallback(
        async ({ page = 1, limit = PAGE_SIZE, q = "" } = {}) => {
            setLoading(true);
            try {
                const { data } = await api.get("/api/chats", {
                    params: { page, limit, q: q || undefined },
                });

                const chats = data?.chats ?? [];
                if (page > 1) {
                    dispatch(mergeChats(chats));
                } else {
                    dispatch(setChats(chats));
                }
                dispatch(setSearchQuery(q));
                dispatch(setPagination(data?.pagination ?? { page, hasMore: false }));
                return chats;
            } catch (error) {
                toast.error(getErrorMessage(error, "Could not load your chats."));
                return [];
            } finally {
                setLoading(false);
            }
        },
        [dispatch]
    );

    const searchChats = useCallback((query) => getChats({ q: query }), [getChats]);

    const deleteChat = useCallback(
        async (chatId) => {
            try {
                await api.delete(`/api/chats/${chatId}`);
                dispatch(deleteChatAction(chatId));
                toast.success("Chat deleted");
                toast.custom(
                    () => createElement(
                        "button",
                        {
                            type: "button",
                            onClick: () => toast.dismiss(),
                            className: "rounded-lg border border-cyan-300/30 bg-zinc-900 px-3 py-2 text-xs font-semibold text-cyan-200 shadow-lg transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300",
                        },
                        "Hide all"
                    ),
                    { id: "chat-delete-hide-all", duration: 5000, unstyled: true }
                );
                return true;
            } catch (error) {
                toast.error(getErrorMessage(error, "Could not delete that chat."));
                return false;
            }
        },
        [dispatch]
    );

    const renameChat = useCallback(
        async (chatId, title) => {
            const nextTitle = String(title ?? "").trim();
            if (!chatId || !nextTitle) return false;
            try {
                const { data } = await api.patch(`/api/chats/${chatId}`, { title: nextTitle });
                dispatch(renameChatAction({ chatId, title: data?.chat?.title ?? nextTitle }));
                return true;
            } catch (error) {
                toast.error(getErrorMessage(error, "Could not rename that chat."));
                return false;
            }
        },
        [dispatch]
    );

    const togglePinChat = useCallback(
        async (chatId) => {
            try {
                const { data } = await api.patch(`/api/chats/${chatId}/pin`);
                dispatch(
                    togglePinChatAction({ chatId, pinned: Boolean(data?.chat?.pinned) })
                );
                return true;
            } catch (error) {
                toast.error(getErrorMessage(error, "Could not update the pin."));
                return false;
            }
        },
        [dispatch]
    );

    return { getChats, searchChats, deleteChat, renameChat, togglePinChat, loading };
}

export default useChatList;
