import { ChevronRight } from "lucide-react";
import { SUGGESTED_PROMPTS } from "../../../config/constants";

/** Two-column grid of starter questions. Clicking one sends it immediately. */
const SuggestedPrompts = ({ onSelect, disabled = false, cardRefs }) => (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTED_PROMPTS.map(({ icon: Icon, text, hint, color, bg }, index) => (
            <button
                key={text}
                ref={(el) => { if (cardRefs) cardRefs[index] = el; }}
                type="button"
                onClick={() => onSelect?.(text)}
                disabled={disabled}
                className="prompt-card group flex items-center gap-3 rounded-xl border border-subtle bg-elevated/60 p-3.5 text-left transition-all duration-200 hover:border-cyan-400/30 hover:bg-elevated focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${bg}`}>
                    <Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-secondary transition-colors group-hover:text-primary">
                        {text}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">{hint}</span>
                </span>
                <ChevronRight
                    className="h-4 w-4 shrink-0 text-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-cyan-400 group-hover:opacity-100"
                    aria-hidden="true"
                />
            </button>
        ))}
    </div>
);

export default SuggestedPrompts;
