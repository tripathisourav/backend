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
                className="group relative flex h-full cursor-pointer flex-col items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-[#0F1217] p-4 text-left transition-all duration-200 hover:border-white/[0.16] hover:bg-[#141820] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#63666E] transition-colors group-hover:text-[#A1A1AA]" aria-hidden="true" />
                <span className="line-clamp-2 w-full flex-1 text-sm leading-snug text-[#ECEBE6]">
                    {text}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4B4E55]">{hint}</span>
                <ChevronRight
                    className="absolute right-3 bottom-3 h-3.5 w-3.5 translate-x-1 text-[#4B4E55] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-[#A1A1AA] group-hover:opacity-100"
                    aria-hidden="true"
                />
            </button>
        ))}
    </div>
);

export default SuggestedPrompts;