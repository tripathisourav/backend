import { memo, useRef, useMemo } from "react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import MarkdownRenderer from "../../../components/markdown/MarkdownRenderer";
import { gsap, motionOK, useGSAP, EASE } from "../../../lib/gsap";
import { cn } from "../../../lib/cn";
import FollowupChips from "./FollowupChips";
import MessageActions from "./MessageActions";
import SourcesPanel from "./SourcesPanel";
import ThinkingIndicator from "./ThinkingIndicator";

/**
 * A single chat message. User turns are right-aligned surface-2 cards;
 * AI turns render editorial-style with avatar, markdown, sources, follow-ups and actions.
 * During streaming, shows plain text with caret to avoid markdown re-parse per token.
 */
const MessageItem = memo(function MessageItem({
    message,
    chatId,
    isLast = false,
    animateOnMount = true,
    isStreaming = false,
    onRegenerate,
    onSendFollowup,
}) {
    const scopeRef = useRef(null);
    const isUser = message.role === "user";
    const isThinking = !isUser && message.streaming && !message.content;
    const isStreamingMessage = !isUser && message.streaming;

    // Remove filter: blur from mount animation — paint cost
    useGSAP(
        () => {
            if (!animateOnMount) return undefined;
            return motionOK(() => {
                gsap.fromTo(
                    scopeRef.current,
                    { y: 16, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.45,
                        ease: EASE.out,
                    }
                );
            });
        },
        { scope: scopeRef, dependencies: [animateOnMount] }
    );

    // User initials from message metadata or fallback to "You"
    const userInitials = useMemo(() => {
        if (message.userInitials) return message.userInitials;
        if (message.userName) {
            return message.userName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2);
        }
        return "YOU";
    }, [message.userInitials, message.userName]);

    if (isUser) {
        return (
            <div ref={scopeRef} className="flex w-full items-start justify-end gap-3">
                <div
                    className={cn(
                        "max-w-[85%] rounded-xl border border-border-hairline bg-surface-2 px-4 py-3.5 text-sm leading-relaxed text-primary",
                        message.failed && "border-semantic-error/40 bg-semantic-error/10 text-semantic-error-text"
                    )}
                >
                    <p className="break-words whitespace-pre-wrap">{message.content}</p>
                    {message.failed && (
                        <p className="mt-1.5 text-[11px] text-semantic-error-text">
                            Failed to send — try again
                        </p>
                    )}
                </div>
                <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-hairline bg-surface-2 text-[10px] font-medium text-text-muted uppercase tracking-wider"
                    aria-label="You"
                >
                    {userInitials}
                </div>
            </div>
        );
    }

    return (
        <div ref={scopeRef} className="flex w-full max-w-3xl mx-auto items-start gap-3.5 space-y-8">
            <div className="flex flex-col items-center shrink-0 pt-0.5">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-surface-2 shadow-card">
                    <BulldogLogo className="h-5.5 w-5.5" />
                </div>
                <span className="mt-1.5 text-[10px] font-medium uppercase tracking-wider text-text-muted">
                    Oi
                </span>
                {message.timestamp && (
                    <span className="mt-0.5 text-[10px] font-mono text-text-muted">
                        {message.timestamp}
                    </span>
                )}
                {message.model && (
                    <span className="mt-0.5 text-[10px] font-mono text-text-muted">
                        {message.model}
                    </span>
                )}
            </div>

            <div className="min-w-0 flex-1">
                {isThinking ? (
                    <ThinkingIndicator />
                ) : (
                    <>
                        <div
                            className={cn(
                                "rounded-xl px-4 py-3.5 text-sm leading-relaxed text-primary",
                                !isStreamingMessage && "bg-surface-2/30"
                            )}
                        >
                            {isStreamingMessage ? (
                                // Plain text during streaming — no markdown re-parse
                                <>
                                    <pre className="whitespace-pre-wrap break-words text-sm leading-relaxed text-primary">
                                        {message.content}
                                    </pre>
                                    <span className="streaming-caret animate-pulse" aria-hidden="true" />
                                </>
                            ) : (
                                <MarkdownRenderer content={message.content} />
                            )}
                        </div>

                        <SourcesPanel sources={message.sources} />
                        <FollowupChips
                            followups={message.followups}
                            onSelect={onSendFollowup}
                            disabled={isStreaming}
                        />
                        {!message.streaming && (
                            <MessageActions
                                content={message.content}
                                chatId={chatId}
                                isLast={isLast}
                                isStreaming={isStreaming}
                                onRegenerate={onRegenerate}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
});

export default MessageItem;