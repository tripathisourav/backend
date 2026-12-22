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
        <div ref={scopeRef} className="mt-3 flex flex-wrap gap-2">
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
                        className="group inline-flex items-center gap-1.5 rounded-full border border-subtle bg-elevated/60 px-3 py-1.5 text-xs text-secondary transition-colors hover:border-cyan-400/30 hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                        {text}
                        <ArrowUpRight
                            className="h-3 w-3 text-muted transition-colors group-hover:text-cyan-400"
                            aria-hidden="true"
                        />
                    </button>
                );
            })}
        </div>
    );
};

export default FollowupChips;
