import { useEffect, useRef, useState } from "react";
import { ArrowUp, Mic, Paperclip, Square } from "lucide-react";
import { cn } from "../../../lib/cn";
import { Tooltip } from "../../../components/ui";

const ICON_BUTTON =
    "rounded-xl p-2 text-muted transition-colors hover:bg-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

/** Sticky composer: owns its draft state; parent only receives onSend. */
const Composer = ({ onSend, isStreaming = false, onStop }) => {
    const textareaRef = useRef(null);
    const [value, setValue] = useState("");
    const [focused, setFocused] = useState(false);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
    }, [value]);

    const submit = () => {
        const text = String(value ?? "").trim();
        if (!text || isStreaming) return;
        setValue("");
        onSend?.(text);
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            submit();
        }
    };

    const canSend = Boolean(String(value ?? "").trim());

    return (
        <div className="sticky bottom-0 z-30 shrink-0 border-t border-border-hairline bg-surface-2/80 px-4 py-4">
            <div className="mx-auto w-full max-w-3xl">
                <div
                    className="rounded-xl border border-border-hairline bg-card-bg shadow-card transition-all duration-200 relative before:absolute before:inset-0 before:rounded-xl before:border-t before:border-white/[0.04] before:pointer-events-none"
                    style={{
                        borderColor: focused ? "#5EEAD4" : "var(--color-border-hairline)",
                        boxShadow: focused
                            ? "0 0 0 3px rgba(94, 234, 212, 0.15), 0 1px 0 0 rgba(255, 255, 255, 0.04) inset, 0 20px 40px -12px rgba(0, 0, 0, 0.5), 0 8px 16px -8px rgba(0, 0, 0, 0.3)"
                            : "var(--shadow-card)",
                    }}
                >
                    <div className="flex items-end gap-2 p-3 relative z-10">
                        <Tooltip content="Soon">
                            <button type="button" disabled className={ICON_BUTTON} aria-label="Attach a file">
                                <Paperclip className="h-5 w-5" />
                            </button>
                        </Tooltip>

                        <textarea
                            ref={textareaRef}
                            value={value}
                            onChange={(event) => setValue(event.target.value)}
                            onKeyDown={handleKeyDown}
                            onFocus={() => setFocused(true)}
                            onBlur={() => setFocused(false)}
                            placeholder="Ask Oi anything..."
                            rows={1}
                            aria-label="Message Oi"
                            className="custom-scrollbar max-h-40 flex-1 resize-none bg-transparent py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none"
                        />

                        <div className="flex shrink-0 items-center gap-1">
                            <Tooltip content="Soon">
                                <button type="button" disabled className={ICON_BUTTON} aria-label="Voice input">
                                    <Mic className="h-5 w-5" />
                                </button>
                            </Tooltip>

                            {isStreaming ? (
                                <button
                                    type="button"
                                    onClick={onStop}
                                    aria-label="Stop generating"
                                    className={cn(
                                        "rounded-xl p-2.5 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none cursor-pointer",
                                        "bg-cta-bg text-cta-text hover:bg-white/5 hover:text-semantic-error-text"
                                    )}
                                >
                                    <Square className="h-4 w-4" />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={submit}
                                    disabled={!canSend}
                                    aria-label="Send message"
                                    className={cn(
                                        "rounded-xl p-2.5 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                                        canSend
                                            ? "bg-cta-bg text-cta-text shadow-lg shadow-cta-bg/20 hover:bg-cta-hover hover:text-cta-text hover:shadow-cta-bg/40"
                                            : "bg-surface-hover text-muted"
                                    )}
                                >
                                    <ArrowUp className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <p className="mt-2.5 text-center text-[11px] font-mono text-muted">
                    Oi can make mistakes — verify important information. · Shift + Enter for a new line
                </p>
            </div>
        </div>
    );
};

export default Composer;