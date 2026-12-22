import { useRef } from "react";

/** Static aurora gradient background — zero animation cost, no paint thrash. */
const AuroraBackground = ({ className = "fixed inset-0" }) => {
    const scopeRef = useRef(null);

    // Canvas void color: #07080A
    const voidColor = "#07080A";

    return (
        <div ref={scopeRef} className={`pointer-events-none z-0 overflow-hidden ${className}`} aria-hidden="true" style={{ backgroundColor: voidColor }}>
            {/* Static radial gradients — no blur filters, no animation */}
            {/* Ice cyan #38BDF8 at ~3% opacity */}
            <div className="absolute left-[-10%] top-[-10%] h-[520px] w-[520px] rounded-full" style={{
                background: "radial-gradient(ellipse at center, rgba(56, 189, 248, 0.028) 0%, transparent 70%)"
            }} />
            {/* Neutral slate lift, bottom-right */}
            <div className="absolute bottom-[-10%] right-[-10%] h-[460px] w-[460px] rounded-full" style={{
                background: "radial-gradient(ellipse at center, rgba(255, 255, 255, 0.02) 0%, transparent 70%)"
            }} />
            {/* Subtle vignette */}
            <div className="absolute inset-0" style={{
                background: `linear-gradient(to top, ${voidColor}CC, transparent)`
            }} />
        </div>
    );
};

export default AuroraBackground;
