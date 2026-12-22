import { useRef } from "react";

/** Static aurora gradient background — zero animation cost, no paint thrash. */
const AuroraBackground = ({ className = "fixed inset-0" }) => {
    const scopeRef = useRef(null);

    // Canvas void color: #090A0C
    const voidColor = "#090A0C";

    return (
        <div ref={scopeRef} className={`pointer-events-none z-0 overflow-hidden ${className}`} aria-hidden="true" style={{ backgroundColor: voidColor }}>
            {/* Static radial gradients — no blur filters, no animation */}
            {/* Cyan/teal #5EEAD4 at ~3% opacity (8/255 ≈ 0.031) */}
            <div className="absolute left-[-10%] top-[-10%] h-[520px] w-[520px] rounded-full" style={{
                background: "radial-gradient(ellipse at center, rgba(94, 234, 212, 0.031) 0%, transparent 70%)"
            }} />
            {/* Blue #38BDF8 at ~2.4% opacity (6/255 ≈ 0.024) */}
            <div className="absolute bottom-[-10%] right-[-10%] h-[460px] w-[460px] rounded-full" style={{
                background: "radial-gradient(ellipse at center, rgba(56, 189, 248, 0.024) 0%, transparent 70%)"
            }} />
            {/* Violet #A855F7 at ~1.6% opacity (4/255 ≈ 0.016) */}
            <div className="absolute left-[55%] top-[40%] h-[320px] w-[320px] rounded-full" style={{
                background: "radial-gradient(ellipse at center, rgba(168, 85, 247, 0.016) 0%, transparent 70%)"
            }} />
            {/* Subtle vignette */}
            <div className="absolute inset-0" style={{
                background: `linear-gradient(to top, ${voidColor}CC, transparent)`
            }} />
        </div>
    );
};

export default AuroraBackground;
