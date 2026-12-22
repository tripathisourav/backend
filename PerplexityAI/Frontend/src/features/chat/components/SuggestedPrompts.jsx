import { ChevronRight } from "lucide-react";
import { SUGGESTED_PROMPTS } from "../../../config/constants";

/**
 * Two-column grid of starter prompts. Clicking one sends it immediately.
 * - Cards use surface-2 with hairline border
 * - 14px monochrome icons in muted gray
 * - Full text with 2-line clamp, no truncation
 * - Subtle hover lift + border brighten, arrow on right
 * - Accepts refs for stagger animation from EmptyState
 */
const SuggestedPrompts = ({ onSelect, disabled = false, cardRefs }) => (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTED_PROMPTS.map(({ icon: Icon, text, hint }, index) => (
            <button
                key={text}
                ref={(el) => {
                    if (cardRefs) cardRefs[index] = el;
                }}
                type="button"
                onClick={() => onSelect?.(text)}
                disabled={disabled}
                className="group relative flex h-full flex-col items-start gap-2.5 rounded-xl border border-border-hairline bg-surface-2 p-4 text-left transition-all duration-200 hover:border-cyan-400/30 hover:shadow-card hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent-subtle focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
                <Icon className="h-3.5 w-3.5 text-text-muted shrink-0 transition-colors group-hover:text-text-secondary" aria-hidden="true" />
                <span className="flex-1 w-full text-sm text-text-primary line-clamp-2 leading-snug">
                    {text}
                </span>
                <span className="text-[11px] text-text-muted">{hint}</span>
                <ChevronRight
                    className="absolute right-3 bottom-3 h-3.5 w-3.5 text-text-muted opacity-0 translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-cyan-400"
                    aria-hidden="true"
                />
            </button>
        ))}
    </div>
);

export default SuggestedPrompts;