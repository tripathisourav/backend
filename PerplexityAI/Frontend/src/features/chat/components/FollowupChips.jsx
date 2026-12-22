import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, motionOK, useGSAP, EASE, DURATION } from "../../../lib/gsap";

/** Three follow-up question chips under an AI answer. */
const FollowupChips = ({ followups = [], onSelect, disabled = false }) => {
    const scopeRef = useRef(null);
    const chipsRef = useRef([]);

    useGSAP(
        () => {
            if (!followups.length) return undefined;
            const chips = chipsRef.current;
            if (!chips.length) return undefined;
            return motionOK(() => {
                gsap.fromTo(
                    chips,
                    { y: 8, opacity: 0 },
                    { y: 0, opacity: 1, duration: DURATION.fast, stagger: 0.05, ease: EASE.out }
                );
            });
        },
        { scope: scopeRef, dependencies: [followups.length] }
    );

    if (!followups.length) return null;

    return (
        <div ref={scopeRef} className="mt-3 flex flex-col gap-1.5">
            {followups.slice(0, 3).map((followup, index) => {
                const text = typeof followup === "string" ? followup : followup?.text;
                if (!text) return null;
                return (
                    <button
                        key={text}
                        ref={(el) => { chipsRef.current[index] = el; }}
                        type="button"
                        onClick={() => onSelect?.(text)}
                        disabled={disabled}
                        className="group inline-flex items-center justify-between gap-2 rounded-md border border-border-hairline bg-surface-1 px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-surface-2 hover:border-border-strong hover:text-text-primary focus-visible:ring-2 focus-visible:ring-accent-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                        <span className="text-left flex-1">{text}</span>
                        <ArrowUpRight
                            className="flex-shrink-0 h-4 w-4 text-text-muted transition-colors group-hover:text-text-primary"
                            aria-hidden="true"
                        />
                    </button>
                );
            })}
        </div>
    );
};

export default FollowupChips;