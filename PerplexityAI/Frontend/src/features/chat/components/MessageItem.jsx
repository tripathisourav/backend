import { memo, useRef } from "react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import MarkdownRenderer from "../../../components/markdown/MarkdownRenderer";
import { gsap, motionOK, useGSAP, EASE } from "../../../lib/gsap";
import { cn } from "../../../lib/cn";
import FollowupChips from "./FollowupChips";
import MessageActions from "./MessageActions";
import SourcesPanel from "./SourcesPanel";
import ThinkingIndicator from "./ThinkingIndicator";

/**
 * A single chat message. User turns are right-aligned bubbles; AI turns render
 * markdown plus sources, follow-ups and actions.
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

    useGSAP(
        () => {
            if (!animateOnMount) return undefined;
            return motionOK(() => {
                gsap.fromTo(
                    scopeRef.current,
                    { y: 16, opacity: 0, filter: "blur(6px)" },
                    {
                        y: 0,
                        opacity: 1,
                        filter: "blur(0px)",
                        duration: 0.45,
                        ease: EASE.out,
                        clearProps: "filter",
                    }
                );
            });
        },
        { scope: scopeRef, dependencies: [animateOnMount] }
    );

    if (isUser) {
        return (
            <div ref={scopeRef} className="flex w-full items-start justify-end gap-3">
                <div
                    className={cn(
                        "max-w-[85%] rounded-2xl rounded-tr-sm border px-4 py-3 text-sm leading-relaxed",
                        message.failed
                            ? "border-danger/40 bg-danger/10 text-red-200"
                            : "border-subtle bg-elevated text-primary"
                    )}
                >
                    <p className="break-words whitespace-pre-wrap">{message.content}</p>
                    {message.failed && (
                        <p className="mt-1 text-[11px] text-red-300">Failed to send — try again</p>
                    )}
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-bold text-white shadow-lg shadow-blue-500/20">
                    Y
                </div>
            </div>
        );
    }

    return (
        <div ref={scopeRef} className="flex w-full items-start gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-subtle bg-elevated shadow-lg shadow-cyan-500/10">
                <BulldogLogo className="h-7 w-7" />
            </div>

            <div className="min-w-0 flex-1">
                {isThinking ? (
                    <ThinkingIndicator />
                ) : (
                    <>
                        <div className="rounded-2xl rounded-tl-sm border border-subtle bg-surface/60 px-4 py-3 backdrop-blur-sm">
                            <MarkdownRenderer content={message.content} />
                            {message.streaming && (
                                <span className="streaming-caret animate-pulse" aria-hidden="true" />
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
