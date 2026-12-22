import { useRef } from "react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import { gsap, motionOK, useGSAP, EASE } from "../../../lib/gsap";

/** "Oi is thinking" bubble: pulsing dots plus a breathing sonar ring. */
const ThinkingIndicator = () => {
    const scopeRef = useRef(null);

    useGSAP(
        () => {
            return motionOK(() => {
                const dots = gsap.utils.toArray(".think-dot");
                if (dots.length) {
                    gsap.to(dots, {
                        y: -4,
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
        <div ref={scopeRef} className="flex w-full max-w-3xl items-start gap-3.5">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-subtle bg-elevated">
                <span
                    className="think-ring absolute inset-0 rounded-xl border border-cyan-400/40"
                    aria-hidden="true"
                />
                <BulldogLogo className="h-7 w-7" animated />
            </div>
            <div>
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-subtle bg-elevated/80 px-4 py-3">
                    <span className="think-dot h-1.5 w-1.5 rounded-full bg-cyan-400 opacity-40" />
                    <span
                        className="think-dot h-1.5 w-1.5 rounded-full bg-cyan-400 opacity-40"
                        style={{ animationDelay: "0.14s" }}
                    />
                    <span
                        className="think-dot h-1.5 w-1.5 rounded-full bg-cyan-400 opacity-40"
                        style={{ animationDelay: "0.28s" }}
                    />
                </div>
                <p className="mt-1.5 text-[11px] font-medium text-muted">Oi is thinking…</p>
            </div>
        </div>
    );
};

export default ThinkingIndicator;
