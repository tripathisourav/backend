import { useEffect, useRef } from "react";
import { ArrowUp, Mic, Paperclip, Square } from "lucide-react";
import { gsap, reducedMotion, useGSAP, DURATION } from "../../../lib/gsap";
import { cn } from "../../../lib/cn";
import { Tooltip } from "../../../components/ui";

const ICON_BUTTON =
    "rounded-xl p-2 text-muted transition-colors hover:bg-hover hover:text-secondary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

/** Sticky composer: autosizing textarea, Enter to send, Stop while streaming. */
const Composer = ({ value = "", onChange, onSend, isStreaming = false, onStop }) => {
    const scopeRef = useRef(null);
    const shellRef = useRef(null);
    const textareaRef = useRef(null);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
    }, [value]);

    useGSAP(
        () => {
            if (reducedMotion()) return undefined;
            const textarea = textareaRef.current;
            const shell = shellRef.current;
            if (!textarea || !shell) return undefined;

            const handleFocus = () => {
                gsap.to(shell, {
                    borderColor: "rgba(34, 211, 238, 0.45)",
                    boxShadow: "0 0 0 3px rgba(34, 211, 238, 0.12)",
                    duration: DURATION.fast,
                    overwrite: "auto",
                });
            };
            const handleBlur = () => {
                gsap.to(shell, {
                    borderColor: "rgba(255, 255, 255, 0.06)",
                    boxShadow: "0 0 0 0 rgba(34, 211, 238, 0)",
                    duration: DURATION.fast,
                    overwrite: "auto",
                });
            };

            textarea.addEventListener("focus", handleFocus);
            textarea.addEventListener("blur", handleBlur);

            return () => {
                textarea.removeEventListener("focus", handleFocus);
                textarea.removeEventListener("blur", handleBlur);
            };
        },
        { scope: scopeRef }
    );

    const submit = () => {
        const text = String(value ?? "").trim();
        if (!text || isStreaming) return;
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
            className="sticky bottom-0 z-30 shrink-0 border-t border-subtle bg-void/80 px-4 py-4 backdrop-blur-2xl"
        >
            <div className="mx-auto w-full max-w-3xl">
                <div
                    ref={shellRef}
                    className="rounded-2xl border border-subtle bg-elevated/80 shadow-card"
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
                            onChange={(event) => onChange?.(event.target.value)}
                            onKeyDown={handleKeyDown}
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
                                    className="rounded-xl bg-white/[0.08] p-2.5 text-primary transition-colors hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none"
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
                                        "rounded-xl p-2.5 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none",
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
