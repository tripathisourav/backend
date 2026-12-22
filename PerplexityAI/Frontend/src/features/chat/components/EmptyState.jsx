import { useRef } from "react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import { gsap, motionOK, useGSAP, EASE, DURATION } from "../../../lib/gsap";
import SuggestedPrompts from "./SuggestedPrompts";

/** First-run screen: brand mark, greeting and starter prompts. */
const EmptyState = ({ onSelect, disabled = false }) => {
    const scopeRef = useRef(null);
    const logoRef = useRef(null);
    const titleRef = useRef(null);
    const subtitleRef = useRef(null);
    const promptCardsRef = useRef([]);

    useGSAP(
        () => {
            return motionOK(() => {
                const timeline = gsap.timeline({ defaults: { ease: EASE.out } });

                if (logoRef.current) {
                    timeline.fromTo(
                        logoRef.current,
                        { scale: 0.82, opacity: 0 },
                        { scale: 1, opacity: 1, duration: DURATION.slow },
                        0
                    );
                }
                if (titleRef.current) {
                    timeline.fromTo(
                        titleRef.current,
                        { y: 12, opacity: 0 },
                        { y: 0, opacity: 1, duration: DURATION.base },
                        "-=0.32"
                    );
                }
                if (subtitleRef.current) {
                    timeline.fromTo(
                        subtitleRef.current,
                        { y: 10, opacity: 0 },
                        { y: 0, opacity: 1, duration: DURATION.base },
                        "-=0.26"
                    );
                }
                const cards = promptCardsRef.current.filter(Boolean);
                if (cards.length) {
                    timeline.fromTo(
                        cards,
                        { y: 14, opacity: 0 },
                        { y: 0, opacity: 1, duration: DURATION.base, stagger: 0.05 },
                        "-=0.2"
                    );
                }

                // subtle idle float on logo inner (small element, cheap)
                if (logoRef.current) {
                    gsap.to(logoRef.current.querySelector(".empty-logo-inner") || logoRef.current, {
                        y: -6,
                        duration: 2.6,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                    });
                }
            });
        },
        { scope: scopeRef }
    );

    return (
        <div
            ref={scopeRef}
            className="flex min-h-full w-full flex-col items-center justify-center px-4 py-12"
        >
            <div ref={logoRef} className="empty-logo relative mb-8">
                <div
                    className="absolute -inset-8 rounded-full bg-gradient-to-r from-cyan-400/15 to-blue-600/15 blur-3xl"
                    aria-hidden="true"
                />
                <div className="empty-logo-inner relative flex h-20 w-20 items-center justify-center rounded-2xl border border-strong/60 bg-elevated shadow-card">
                    <BulldogLogo className="h-14 w-14" animated />
                </div>
            </div>

            <h2 ref={titleRef} className="empty-title text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                Oi, mate.
            </h2>
            <p ref={subtitleRef} className="empty-subtitle mt-3 mb-10 max-w-md text-center text-sm leading-relaxed text-secondary">
                What are we digging into today? Ask anything — I read the live web and show my
                sources.
            </p>

            <div className="w-full max-w-2xl">
                <SuggestedPrompts
                    onSelect={onSelect}
                    disabled={disabled}
                    cardRefs={promptCardsRef}
                />
            </div>
        </div>
    );
};

export default EmptyState;
