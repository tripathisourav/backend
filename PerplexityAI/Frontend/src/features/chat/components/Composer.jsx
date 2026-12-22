import { useEffect, useRef, useState } from "react";
import { ArrowUp, Mic, Paperclip, Square } from "lucide-react";
import { cn } from "../../../lib/cn";
import { Tooltip } from "../../../components/ui";
import ModelSelector from "./ModelSelector";

const ICON_BUTTON =
    "cursor-pointer rounded-xl p-2 text-zinc-500 transition-colors hover:bg-white/[0.045] hover:text-zinc-300 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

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
        <div className="sticky bottom-0 z-30 shrink-0 border-t border-white/[0.06] bg-[#07080A]/85 px-4 py-4 backdrop-blur-sm">
            <div className="mx-auto w-full max-w-3xl">
                <div
                    className={cn(
                        "relative rounded-2xl border bg-[#0F1217] transition-all duration-200",
                        "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_20px_40px_-24px_rgba(0,0,0,0.9)]",
                        focused
                            ? "border-[#38BDF8]/40 ring-1 ring-[#38BDF8]/25"
                            : "border-white/[0.09]"
                    )}
                >
                    <div className="flex items-end gap-2 p-3 relative z-10">
                        <Tooltip content="Soon">
                            <button type="button" disabled className={ICON_BUTTON} aria-label="Attach a file">
                                <Paperclip className="h-5 w-5" />
                            </button>
                        </Tooltip>

                        {/* Model selector — left side near attach */}
                        <ModelSelector isStreaming={isStreaming} />

                        <textarea
                            ref={textareaRef}
                            value={value}
                            onChange={(event) => setValue(event.target.value)}
                            onKeyDown={handleKeyDown}
                            onFocus={() => setFocused(true)}
                            onBlur={() => setFocused(false)}
                            placeholder="Ask OI anything..."
                            rows={1}
                            aria-label="Message OI"
                            className="custom-scrollbar max-h-40 flex-1 resize-none bg-transparent py-2.5 text-[15px] text-[#F4F3EF] placeholder:text-[#52555C] focus:outline-none"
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
                                        "cursor-pointer rounded-xl bg-[#EF4444] p-2.5 text-white transition-colors hover:bg-[#DC2626] focus-visible:ring-2 focus-visible:ring-[#EF4444]/60 focus-visible:outline-none"
                                    )}
                                >
                                    <Square className="h-4 w-4 fill-current" />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={submit}
                                    disabled={!canSend}
                                    aria-label="Send message"
                                    className={cn(
                                        "rounded-xl p-2.5 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none",
                                        canSend
                                            ? "cursor-pointer bg-[#F4F3EF] text-[#08090B] hover:bg-white"
                                            : "cursor-not-allowed bg-white/[0.06] text-zinc-600"
                                    )}
                                >
                                    <ArrowUp className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <p className="mt-2.5 text-center text-[11px] font-mono text-muted">
                    OI can make mistakes — verify important information. · Shift + Enter for a new line
                </p>
            </div>
        </div>
    );
};

export default Composer;