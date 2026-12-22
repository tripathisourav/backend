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
                        className="group inline-flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-transparent px-3 py-2 text-[13px] text-[#A1A1AA] transition-colors hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-[#F4F3EF] focus-visible:ring-2 focus-visible:ring-[#38BDF8]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <span className="flex-1 text-left">{text}</span>
                        <ArrowUpRight
                            className="h-4 w-4 flex-shrink-0 text-[#63666E] transition-colors group-hover:text-[#F4F3EF]"
                            aria-hidden="true"
                        />
                    </button>
                );
            })}
        </div>
    );
};

export default FollowupChips;