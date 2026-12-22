import { memo, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import { Globe } from "lucide-react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import MarkdownRenderer from "../../../components/markdown/MarkdownRenderer";
import { gsap, motionOK, useGSAP, EASE } from "../../../lib/gsap";
import { cn } from "../../../lib/cn";
import FollowupChips from "./FollowupChips";
import MessageActions from "./MessageActions";
import SourcesPanel from "./SourcesPanel";
import ThinkingIndicator from "./ThinkingIndicator";

/**
 * A single chat message.
 * User turns: right-aligned #15181E bubble with a neutral YOU pill.
 * AI turns: open editorial canvas — slim emblem/serif meta row, then content
 * rendered directly on the void (no bubble, no box), sources, follow-ups, actions.
 * During streaming, shows plain text with an ice-cyan caret.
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

    // Get available models to map model ID to shortLabel
    const availableModels = useSelector((state) => state.chat.availableModels);
    const modelLabel = useMemo(() => {
        if (!message.model) return null;
        const model = availableModels.find((m) => m.id === message.model);
        return model?.shortLabel || model?.label || message.model;
    }, [message.model, availableModels]);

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

    if (isUser) {
        return (
            <div ref={scopeRef} className="flex w-full items-start justify-end">
                <div
                    className={cn(
                        "max-w-[85%] rounded-2xl rounded-tr-sm border border-white/[0.09] bg-[#15181E] px-4 py-3",
                        "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]",
                        message.failed && "border-[#EF4444]/40 bg-[#EF4444]/10"
                    )}
                >
                    <div className="mb-1.5 flex items-center justify-end">
                        <span className="rounded border border-white/[0.08] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[#63666E]">
                            You
                        </span>
                    </div>
                    <p className="text-[14.5px] leading-[1.65] break-words whitespace-pre-wrap text-[#ECEBE6]">
                        {message.content}
                    </p>
                    {message.failed && (
                        <p className="mt-1.5 text-[11px] text-[#EF4444]">
                            Failed to send — try again
                        </p>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div ref={scopeRef} className="w-full">
            {/* Slim meta row: emblem + OI + model + time */}
            <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#111419]">
                    <BulldogLogo className="h-4 w-4 text-[#F4F3EF]" />
                </div>
                <span className="text-[13px] font-medium tracking-tight text-[#F4F3EF]">OI</span>
                {modelLabel && (
                    <span className="truncate font-mono text-[11px] uppercase tracking-[0.14em] text-[#63666E]">
                        {modelLabel}
                    </span>
                )}
                {message.timestamp && (
                    <span className="ml-auto shrink-0 font-mono text-[11px] text-[#4B4E55]">
                        {message.timestamp}
                    </span>
                )}
            </div>

            <div className="mt-3 pl-8">
                {isThinking ? (
                    <ThinkingIndicator />
                ) : (
                    <>
                        {isStreamingMessage && (
                            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/20 bg-[#38BDF8]/[0.06] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7DD3FC]">
                                <Globe className="h-3 w-3 animate-pulse" aria-hidden="true" />
                                Searching the web…
                            </span>
                        )}

                        {/* OPEN EDITORIAL CANVAS — no bubble, no box */}
                        <div className="text-[15px] leading-[1.7] text-[#ECEBE6]">
                            {isStreamingMessage ? (
                                // Plain text during streaming — no markdown re-parse
                                <>
                                    <pre className="font-sans text-[15px] leading-[1.7] break-words whitespace-pre-wrap text-[#ECEBE6]">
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