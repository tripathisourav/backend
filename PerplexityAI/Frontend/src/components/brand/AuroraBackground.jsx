import { useRef } from "react";

/** Static aurora gradient background — zero animation cost, no paint thrash. */
const AuroraBackground = ({ className = "fixed inset-0" }) => {
    const scopeRef = useRef(null);

    return (
        <div ref={scopeRef} className={`pointer-events-none z-0 overflow-hidden ${className}`} aria-hidden="true">
            {/* Static radial gradients — no blur filters, no animation */}
            <div className="absolute left-[-10%] top-[-10%] h-[520px] w-[520px] rounded-full bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent" />
            <div className="absolute bottom-[-10%] right-[-10%] h-[460px] w-[460px] rounded-full bg-gradient-to-bl from-blue-600/10 via-transparent to-transparent" />
            <div className="absolute left-[55%] top-[40%] h-[320px] w-[320px] rounded-full bg-gradient-to-br from-violet-500/5 via-transparent to-transparent" />
            {/* Subtle vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />
        </div>
    );
};

export default AuroraBackground;
