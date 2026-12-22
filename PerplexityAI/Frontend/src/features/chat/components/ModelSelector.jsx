import { useRef, useEffect, useState } from "react";
import { ChevronDown, Check, AlertCircle } from "lucide-react";
import { useModels } from "../hooks/useModels";
import { cn } from "../../../lib/cn";

/**
 * Model selector dropdown — compact pill button with keyboard-accessible menu.
 * Shows model shortLabel + badge, opens upward near composer.
 * Respects streaming state (disabled while streaming).
 */
const ModelSelector = ({ isStreaming = false, disabled = false }) => {
    const { models, selectedModel, selectedModelId, selectModel, loading, error } = useModels();
    const [open, setOpen] = useState(false);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (triggerRef.current?.contains(event.target)) return;
            if (menuRef.current?.contains(event.target)) return;
            setOpen(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Keyboard navigation
    useEffect(() => {
        function handleKeyDown(event) {
            if (!open) return;
            const items = menuRef.current?.querySelectorAll('[role="menuitem"]:not([disabled])');
            if (!items?.length) return;
            const currentIndex = Array.from(items).findIndex((el) => el === document.activeElement);

            switch (event.key) {
                case "ArrowDown":
                    event.preventDefault();
                    items[(currentIndex + 1) % items.length]?.focus();
                    break;
                case "ArrowUp":
                    event.preventDefault();
                    items[(currentIndex - 1 + items.length) % items.length]?.focus();
                    break;
                case "Enter":
                case " ":
                    event.preventDefault();
                    if (currentIndex >= 0) items[currentIndex]?.click();
                    break;
                case "Escape":
                    setOpen(false);
                    triggerRef.current?.focus();
                    break;
            }
        }
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open]);

    if (loading && models.length === 0) {
        return (
            <button
                ref={triggerRef}
                type="button"
                disabled
                className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5",
                    "border border-white/[0.09] bg-white/[0.03] text-xs font-medium text-[#63666E]",
                    "cursor-not-allowed opacity-70"
                )}
                aria-label="Loading models"
            >
                <span className="flex items-center gap-1.5">
                    <svg className="h-3.5 w-3.5 animate-spin text-[#F59E0B]" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" strokeDasharray="31.4 31.4" strokeLinecap="round" />
                    </svg>
                    Loading models…
                </span>
            </button>
        );
    }

    if (models.length === 0 && error) {
        // Fallback: show default model name with error indicator
        return (
            <button
                ref={triggerRef}
                type="button"
                disabled
                className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5",
                    "border border-white/[0.09] bg-white/[0.03] text-xs font-medium text-[#63666E]",
                    "cursor-not-allowed opacity-70"
                )}
                aria-label="Model selection unavailable"
                title="Could not load models"
            >
                <AlertCircle className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>Model unavailable</span>
            </button>
        );
    }

    const selected = selectedModel || models.find((m) => m.id === selectedModelId) || models[0];

    const handleSelect = (modelId) => {
        if (!isStreaming && !disabled) {
            selectModel(modelId);
            setOpen(false);
        }
    };

    return (
        <div className="relative inline-flex">
            {/* Trigger button */}
            <button
                ref={triggerRef}
                type="button"
                onClick={() => !isStreaming && !disabled && setOpen((prev) => !prev)}
                disabled={isStreaming || disabled}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={isStreaming ? "Wait for current response to finish" : `Current model: ${selected?.shortLabel || selected?.label || "Select model"}`}
                className={cn(
                    "inline-flex h-8 max-w-[200px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5",
                    "text-xs font-medium transition-colors duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F1217]",
                    isStreaming || disabled
                        ? "border-white/[0.06] bg-white/[0.02] text-[#63666E] cursor-not-allowed opacity-70"
                        : "border-white/[0.09] bg-white/[0.04] text-zinc-300 hover:border-white/[0.16] hover:bg-white/[0.06] hover:text-[#F4F3EF] cursor-pointer"
                )}
            >
                <span className="truncate text-xs">{selected?.shortLabel || selected?.label || "Model"}</span>
                {selected?.badge && (
                    <span className="flex h-4 items-center rounded border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#F59E0B]">
                        {selected.badge}
                    </span>
                )}
                <ChevronDown className={cn("h-3 w-3 flex-shrink-0 transition-transform duration-150", open && "rotate-180")} aria-hidden="true" />
            </button>

            {/* Dropdown menu — solid dark plate, above messages and composer */}
            {open && (
                <div
                    ref={menuRef}
                    role="menu"
                    className={cn(
                        "absolute bottom-full left-0 z-50 mb-2 w-80 max-w-[calc(100vw-2rem)]",
                        "rounded-2xl border border-white/[0.09] bg-[#111419]/95 p-1.5",
                        "shadow-2xl shadow-black/80 backdrop-blur-xl",
                        "animate-in fade-in-0 zoom-in-95 duration-150",
                        "custom-scrollbar max-h-[320px] overflow-y-auto"
                    )}
                >
                    {models.map((model) => {
                        const isSelected = model.id === selectedModelId;
                        const isAvailable = model.available;

                        return (
                            <button
                                key={model.id}
                                type="button"
                                role="menuitem"
                                tabIndex={isAvailable ? 0 : -1}
                                onClick={() => handleSelect(model.id)}
                                disabled={!isAvailable || isStreaming || disabled}
                                aria-selected={isSelected}
                                aria-disabled={!isAvailable || isStreaming || disabled}
                                className={cn(
                                    "flex w-full items-start gap-2.5 px-3 py-2.5 rounded-lg",
                                    "text-left transition-colors duration-150",
                                    "focus-visible:outline-none focus-visible:bg-white/[0.07]",
                                    isSelected
                                        ? "bg-white/[0.06]"
                                        : "hover:bg-white/[0.05]",
                                    !isAvailable || isStreaming || disabled
                                        ? "opacity-50 cursor-not-allowed"
                                        : "cursor-pointer"
                                )}
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="min-w-0 truncate text-[13px] font-medium text-[#F4F3EF]">
                                            {model.label}
                                        </span>
                                        {model.badge && (
                                            <span className="flex-shrink-0 rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                                                {model.badge}
                                            </span>
                                        )}
                                        {isSelected && (
                                            <Check className="h-3.5 w-3.5 flex-shrink-0 text-[#F59E0B]" aria-hidden="true" />
                                        )}
                                    </div>
                                    <div className="mt-1 flex items-center gap-2">
                                        <p className="min-w-0 flex-1 truncate text-[11px] leading-snug text-[#63666E]">
                                            {model.description}
                                        </p>
                                        {!isAvailable && (
                                            <span
                                                className="flex-shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[#4B4E55]"
                                                title="API key missing or model unavailable"
                                            >
                                                Unavailable
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        );
                    })}

                    {models.some((m) => !m.available) && (
                        <div className="mt-1 border-t border-white/[0.07] pt-1.5">
                            <p className="px-3 py-1.5 font-mono text-[10px] text-[#4B4E55]">
                                Dimmed models need an API key in server .env
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ModelSelector;