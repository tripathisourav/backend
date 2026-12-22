import { useEffect, useRef, useState } from "react";
import { ArrowUp, Mic, Paperclip, Square } from "lucide-react";
import { cn } from "../../../lib/cn";
import { Tooltip } from "../../../components/ui";

const ICON_BUTTON =
    "rounded-xl p-2 text-muted transition-colors hover:bg-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

/** Sticky composer: owns its draft state; parent only receives onSend. */
const Composer = ({ onSend, isStreaming = false, onStop }) => {
    const scopeRef = useRef(null);
    const shellRef = useRef(null);
    const textareaRef = useRef(null);
    const [value, setValue] = useState("");

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
    }, [value]);

    // CSS-only focus ring — no GSAP needed
    const handleFocus = () => {
        shellRef.current?.style.setProperty("--focus-ring", "1");
    };
    const handleBlur = () => {
        shellRef.current?.style.setProperty("--focus-ring", "0");
    };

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
        <div
            ref={scopeRef}
            className="sticky bottom-0 z-30 shrink-0 border-t border-subtle bg-void/80 px-4 py-4"
        >
            <div className="mx-auto w-full max-w-3xl">
                <div
                    ref={shellRef}
                    className="rounded-2xl border border-subtle bg-elevated/80 shadow-card transition-all duration-200"
                    style={{
                        borderColor: "rgba(255, 255, 255, 0.06)",
                        boxShadow: "0 0 0 0 rgba(34, 211, 238, 0)",
                    }}
                >
                    <div className="flex items-end gap-2 p-3">
                        <Tooltip content="Coming soon">
                            <button type="button" disabled className={ICON_BUTTON} aria-label="Attach a file">
                                <Paperclip className="h-5 w-5" />
                            </button>
                        </Tooltip>

                        <textarea
                            ref={textareaRef}
                            value={value}
                            onChange={(event) => setValue(event.target.value)}
                            onKeyDown={handleKeyDown}
                            onFocus={handleFocus}
                            onBlur={handleBlur}
                            placeholder="Ask Oi anything…"
                            rows={1}
                            aria-label="Message Oi"
                            className="custom-scrollbar max-h-40 flex-1 resize-none bg-transparent py-2.5 text-sm text-primary placeholder:text-muted focus:outline-none"
                        />

                        <div className="flex shrink-0 items-center gap-1">
                            <Tooltip content="Coming soon">
                                <button type="button" disabled className={ICON_BUTTON} aria-label="Voice input">
                                    <Mic className="h-5 w-5" />
                                </button>
                            </Tooltip>

                            {isStreaming ? (
                                <button
                                    type="button"
                                    onClick={onStop}
                                    aria-label="Stop generating"
                                    className="rounded-xl bg-white/[0.08] p-2.5 text-primary transition-colors hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none cursor-pointer"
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
                                        "rounded-xl p-2.5 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                                        canSend
                                            ? "bg-gradient-to-r from-cyan-400 to-blue-600 text-black shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40"
                                            : "bg-white/[0.04] text-muted"
                                    )}
                                >
                                    <ArrowUp className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <p className="mt-2.5 text-center text-[11px] font-medium text-muted">
                    Oi can make mistakes — verify important information. · Shift + Enter for a new line
                </p>
            </div>
        </div>
    );
};

export default Composer;
