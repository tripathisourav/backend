import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router";
import ChatHeader from "../components/ChatHeader";
import ChatSidebar from "../components/ChatSidebar";
import Composer from "../components/Composer";
import EmptyState from "../components/EmptyState";
import MessageList from "../components/MessageList";
import { setCurrentChatId } from "../chat.slice";
import { useChatList } from "../hooks/useChatList";
import { useMessages } from "../hooks/useMessages";
import { useSendMessage } from "../hooks/useSendMessage";

/** Chat shell: sidebar + header + message list + composer. */
const Dashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { chatId: routeChatId } = useParams();

    const chats = useSelector((state) => state.chat.chats);
    const currentChatId = useSelector((state) => state.chat.currentChatId);
    const { getChats, renameChat, togglePinChat } = useChatList();
    const { getMessages } = useMessages();
    const { sendMessage, stop, isStreaming } = useSendMessage();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const activeChatId = routeChatId ?? currentChatId;
    const activeChat = activeChatId ? chats[activeChatId] ?? null : null;
    const messages = useMemo(() => activeChat?.messages ?? [], [activeChat]);

    const hasMessages = messages.length > 0;

    useEffect(() => {
        getChats();
    }, [getChats]);

    useEffect(() => {
        if (activeChatId) getMessages(activeChatId);
    }, [activeChatId, getMessages]);

    const handleSelectChat = useCallback(
        (chatId) => {
            dispatch(setCurrentChatId(chatId));
            navigate(`/chat/${chatId}`);
            setSidebarOpen(false);
        },
        [dispatch, navigate]
    );

    const handleNewChat = useCallback(() => {
        dispatch(setCurrentChatId(null));
        navigate("/");
        setSidebarOpen(false);
    }, [dispatch, navigate]);

    const handleSend = useCallback(
        (text) => {
            const content = String(text ?? "").trim();
            if (!content || isStreaming) return;
            sendMessage({ message: content, chatId: activeChatId });
        },
        [isStreaming, sendMessage, activeChatId]
    );

    const handleRegenerate = useCallback(() => {
        if (isStreaming) return;
        const lastUserMessage = [...messages].reverse().find((message) => message.role === "user");
        if (lastUserMessage) {
            sendMessage({ message: lastUserMessage.content, chatId: activeChatId });
        }
    }, [isStreaming, messages, sendMessage, activeChatId]);

    return (
        <div className="relative h-screen overflow-hidden bg-void text-primary before:absolute before:inset-0 before:bg-gradient-to-br before:from-teal-500/[0.02] before:via-transparent before:to-blue-500/[0.02] before:pointer-events-none">
            <ChatSidebar
                isOpen={sidebarOpen}
                activeChatId={activeChatId}
                onClose={() => setSidebarOpen(false)}
                onSelect={handleSelectChat}
                onNewChat={handleNewChat}
            />

            <main className="relative z-10 flex h-screen flex-col md:pl-[280px]">
                <ChatHeader
                    title={activeChat?.title}
                    chatId={activeChatId}
                    pinned={Boolean(activeChat?.pinned)}
                    onRename={(title) => renameChat(activeChatId, title)}
                    onTogglePin={() => togglePinChat(activeChatId)}
                    onOpenSidebar={() => setSidebarOpen(true)}
                />

                <div className="custom-scrollbar flex-1 overflow-y-auto transition-opacity duration-300 ease-out">
                    {hasMessages ? (
                        <div className="mx-auto w-full max-w-3xl px-4 py-8">
                            <MessageList
                                key={activeChatId ?? "new-chat"}
                                messages={messages}
                                chatId={activeChatId}
                                isStreaming={isStreaming}
                                onRegenerate={handleRegenerate}
                                onSendFollowup={handleSend}
                            />
                        </div>
                    ) : (
                        <EmptyState onSelect={handleSend} disabled={isStreaming} />
                    )}
                </div>

                {hasMessages && (
                    <Composer
                        onSend={handleSend}
                        isStreaming={isStreaming}
                        onStop={stop}
                    />
                )}
            </main>
        </div>
    );
};

export default Dashboard;
