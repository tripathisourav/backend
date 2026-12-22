import { gsap, motionOK, useGSAP, EASE, DURATION } from "../../../lib/gsap";

/**
 * Shared auth-page mount timeline:
 * logo scales 0.9 → 1, then `.auth-field` elements stagger in.
 * Uses ref for logo, scope.querySelectorAll for fields (stable in auth pages).
 * Respects `prefers-reduced-motion` (elements are visible by default).
 */
export function useAuthAnimations(scope) {
    const logoRef = { current: null };

    useGSAP(
        () => {
            return motionOK(() => {
                const timeline = gsap.timeline({ defaults: { ease: EASE.out } });
                if (logoRef.current) {
                    timeline.fromTo(
                        logoRef.current,
                        { scale: 0.9, opacity: 0 },
                        { scale: 1, opacity: 1, duration: DURATION.slow },
                        0
                    );
                }
                // Use scope to find fields — stable in auth pages
                if (scope?.current) {
                    const fields = scope.current.querySelectorAll(".auth-field");
                    if (fields.length) {
                        timeline.fromTo(
                            gsap.utils.toArray(fields),
                            { y: 10, opacity: 0 },
                            { y: 0, opacity: 1, duration: DURATION.base, stagger: 0.06 },
                            0.15
                        );
                    }
                }
            });
        },
        { scope, dependencies: [] }
    );

    return { logoRef };
}

export default useAuthAnimations;
