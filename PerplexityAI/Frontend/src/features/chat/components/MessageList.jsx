import { useEffect, useRef, useState } from "react";
import MessageItem from "./MessageItem";

/** Scrolling list of messages with auto-scroll to the newest turn. */
const MessageList = ({ messages, chatId, isStreaming = false, onRegenerate, onSendFollowup }) => {
    const bottomRef = useRef(null);
    const [initialCount] = useState(() => messages.length);
    const lastMessage = messages[messages.length - 1];
    const lastLength = lastMessage?.content?.length ?? 0;

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            block: "end",
            behavior: isStreaming ? "auto" : "smooth",
        });
    }, [messages.length, lastLength, isStreaming]);

    return (
        <div className="space-y-6">
            {messages.map((message, index) => (
                <MessageItem
                    key={message.id}
                    message={message}
                    chatId={chatId}
                    isLast={index === messages.length - 1}
                    animateOnMount={index >= initialCount}
                    isStreaming={isStreaming}
                    onRegenerate={onRegenerate}
                    onSendFollowup={onSendFollowup}
                />
            ))}
            <div ref={bottomRef} />
        </div>
    );
};

export default MessageList;
