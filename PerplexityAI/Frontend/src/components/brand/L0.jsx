import { cn } from "../../lib/cn";

/**
 * Apex Watchdog emblem — angular bull/bulldog head built from hard geometry:
 * pinned pointed ears, a heavy brow slab, squared muzzle and a chevron collar.
 * Drawn in `currentColor` (monochrome) with a single piercing amber eye slit.
 * `animated` adds a slow pulse to that eye only.
 * Scales cleanly at 20px, 28px, 40px and 300px (watermark).
 */
const OiMark = ({ className = "h-10 w-10", animated = false }) => (
    <svg
        viewBox="0 0 120 120"
        className={cn("shrink-0", className)}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="OI watchdog emblem"
    >
        {/* Pinned, pointed ears */}
        <path d="M20 14 L45 30 L28 46 Z" fill="currentColor" />
        <path d="M100 14 L75 30 L92 46 Z" fill="currentColor" />

        {/* Skull — heavy brow line, hard cheekbones, squared jaw */}
        <path d="M30 30 H90 L98 54 L88 74 L60 92 L32 74 L22 54 Z" fill="currentColor" />

        {/* Deep-set eye slits — left is a cutout, right is the amber optic */}
        <path d="M31 47 H55 L50 57 H28 Z" fill="#08090B" opacity="0.92" />
        <path
            d="M65 47 H89 L92 57 H70 Z"
            fill="#F59E0B"
            className={animated ? "animate-pulse" : undefined}
            style={animated ? { transformOrigin: "78px 52px", animationDuration: "2.8s" } : undefined}
        />

        {/* Squared muzzle / snout */}
        <path d="M45 66 H75 L70 82 H50 Z" fill="#08090B" opacity="0.82" />

        {/* Geometric collar / chevron base */}
        <path d="M16 82 L60 98 L104 82 L104 92 L60 108 L16 92 Z" fill="currentColor" />
    </svg>
);

export { OiMark as BulldogLogo };
export default OiMark;
