import { gsap, motionOK, useGSAP, EASE, DURATION } from "../../../lib/gsap";

/**
 * Shared auth-page mount timeline:
 * logo scales 0.9 → 1, then `.auth-field` elements stagger in.
 * Respects `prefers-reduced-motion` (elements are visible by default).
 */
export function useAuthAnimations(scope) {
    useGSAP(
        () => {
            return motionOK(() => {
                const timeline = gsap.timeline({ defaults: { ease: EASE.out } });
                timeline.fromTo(
                    ".auth-logo",
                    { scale: 0.9, opacity: 0 },
                    { scale: 1, opacity: 1, duration: DURATION.slow },
                    0
                );
                timeline.fromTo(
                    ".auth-field",
                    { y: 10, opacity: 0 },
                    { y: 0, opacity: 1, duration: DURATION.base, stagger: 0.06 },
                    0.15
                );
            });
        },
        { scope }
    );
}

export default useAuthAnimations;
