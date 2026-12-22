import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export { gsap, useGSAP };

export const EASE = {
    out: "power3.out",
    inOut: "power2.inOut",
};

export const DURATION = {
    fast: 0.25,
    base: 0.4,
    slow: 0.6,
};

/**
 * Runs `build` only when the user has not requested reduced motion.
 * Returns a cleanup function that reverts the matchMedia context.
 */
export function motionOK(build) {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", build);
    return () => media.revert();
}

/**
 * Imperative counterpart to `motionOK` for one-off animations fired from event
 * handlers (where a matchMedia context is overkill).
 */
export function reducedMotion() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
