import { useRef } from "react";
import { gsap, motionOK, useGSAP, EASE } from "../../../lib/gsap";

/** "OI is thinking" — three ice-cyan dots on the canvas, no bubble. */
const ThinkingIndicator = () => {
    const scopeRef = useRef(null);

    useGSAP(
        () => {
            return motionOK(() => {
                const dots = gsap.utils.toArray(".think-dot");
                if (dots.length) {
                    gsap.to(dots, {
                        y: -3,
                        opacity: 1,
                        duration: 0.42,
                        stagger: 0.14,
                        repeat: -1,
                        yoyo: true,
                        ease: EASE.inOut,
                    });
                }
                gsap.fromTo(
                    ".think-ring",
                    { scale: 0.85, opacity: 0.5 },
                    {
                        scale: 1.5,
                        opacity: 0,
                        duration: 1.8,
                        repeat: -1,
                        ease: "power1.out",
                    }
                );
            });
        },
        { scope: scopeRef }
    );

    return (
        <div ref={scopeRef} className="flex items-center gap-3 py-1">
            <div className="relative flex items-center gap-1.5">
                <span
                    className="think-ring pointer-events-none absolute -inset-1.5 rounded-full border border-[#38BDF8]/25"
                    aria-hidden="true"
                />
                <span className="think-dot h-1.5 w-1.5 rounded-full bg-[#38BDF8] opacity-40" />
                <span
                    className="think-dot h-1.5 w-1.5 rounded-full bg-[#38BDF8] opacity-40"
                    style={{ animationDelay: "0.14s" }}
                />
                <span
                    className="think-dot h-1.5 w-1.5 rounded-full bg-[#38BDF8] opacity-40"
                    style={{ animationDelay: "0.28s" }}
                />
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#63666E]">
                OI is thinking…
            </p>
        </div>
    );
};

export default ThinkingIndicator;
