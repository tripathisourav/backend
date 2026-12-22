import { cn } from "../../lib/cn";

/**
 * The Oi bulldog mark. Pure SVG (no GSAP) — parents animate it.
 * `animated` adds lightweight CSS motion (pulsing eye + sonar rings).
 */
const BulldogLogo = ({ className = "h-10 w-10", animated = false }) => (
    <svg
        viewBox="0 0 120 120"
        className={cn("shrink-0", className)}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Oi bulldog logo"
    >
        <defs>
            <linearGradient id="oi-bulldog-head" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="55%" stopColor="#0891b2" />
                <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
            <linearGradient id="oi-bulldog-snout" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
        </defs>

        {animated && (
            <>
                <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="1.5"
                    opacity="0.45"
                    className="animate-ping"
                    style={{ transformOrigin: "60px 60px", animationDuration: "2.4s" }}
                />
                <circle
                    cx="60"
                    cy="60"
                    r="47"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="1"
                    opacity="0.3"
                    className="animate-ping"
                    style={{ transformOrigin: "60px 60px", animationDuration: "2.4s", animationDelay: "0.6s" }}
                />
            </>
        )}

        {/* ears */}
        <path d="M27 42 C15 29 17 14 31 22 L46 35 Z" fill="url(#oi-bulldog-head)" stroke="#0e7490" strokeWidth="1.5" />
        <path d="M93 42 C105 29 103 14 89 22 L74 35 Z" fill="url(#oi-bulldog-head)" stroke="#0e7490" strokeWidth="1.5" />

        {/* head */}
        <path
            d="M60 17 C86 17 101 36 101 61 C101 85 84 103 60 103 C36 103 19 85 19 61 C19 36 34 17 60 17 Z"
            fill="url(#oi-bulldog-head)"
            stroke="#0e7490"
            strokeWidth="2"
        />

        {/* muzzle */}
        <ellipse cx="60" cy="73" rx="27" ry="21" fill="url(#oi-bulldog-snout)" opacity="0.95" />
        <ellipse cx="60" cy="73" rx="27" ry="21" fill="none" stroke="#64748b" strokeWidth="1.2" opacity="0.6" />

        {/* eyes */}
        <circle cx="43" cy="55" r="9" fill="#0f172a" />
        <circle cx="77" cy="55" r="9" fill="#0f172a" />
        <circle cx="43" cy="55" r="4.5" fill="#22d3ee" className={animated ? "animate-pulse" : undefined} />
        <circle
            cx="77"
            cy="55"
            r="4.5"
            fill="#22d3ee"
            className={animated ? "animate-pulse" : undefined}
            style={animated ? { animationDelay: "0.2s" } : undefined}
        />
        <circle cx="45" cy="53" r="1.6" fill="#ffffff" opacity="0.9" />
        <circle cx="79" cy="53" r="1.6" fill="#ffffff" opacity="0.9" />

        {/* brows */}
        <path d="M34 44 Q43 40 51 44" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <path d="M69 44 Q77 40 86 44" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

        {/* nose + mouth */}
        <path d="M51 65 C51 60.5 69 60.5 69 65 C69 69.5 63 72 60 72 C57 72 51 69.5 51 65 Z" fill="#0f172a" />
        <path d="M60 72 L60 78" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        <path d="M47 79 Q60 91 73 79" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M42 84 Q60 97 78 84" fill="none" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
    </svg>
);

export { BulldogLogo };
export default BulldogLogo;

