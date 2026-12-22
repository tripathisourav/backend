import { cn } from "../../lib/cn";

/**
 * OiMark — minimal geometric mark.
 * Thin silver ring (watchdog eye aperture) + single teal pupil.
 * `animated` adds a subtle pulse to the pupil only.
 */
const OiMark = ({ className = "h-10 w-10", animated = false }) => (
    <svg
        viewBox="0 0 120 120"
        className={cn("shrink-0", className)}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Oi logo"
    >
        {/* Aperture ring — thin silver stroke */}
        <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.5"
            strokeLinecap="round"
        />

        {/* Inner aperture hint — even thinner, lighter */}
        <circle
            cx="60"
            cy="60"
            r="38"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="0.75"
            strokeLinecap="round"
            opacity="0.5"
        />

        {/* Pupil — single teal dot */}
        <circle
            cx="60"
            cy="60"
            r={animated ? 4 : 3.5}
            fill="#5EEAD4"
            className={animated ? "animate-pulse" : undefined}
            style={animated ? { transformOrigin: "60px 60px", animationDuration: "2.4s" } : undefined}
        />
    </svg>
);

export { OiMark as BulldogLogo };
export default OiMark;