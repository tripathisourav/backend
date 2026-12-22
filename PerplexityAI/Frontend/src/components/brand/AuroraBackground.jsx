import { useRef } from "react";
import { gsap, motionOK, useGSAP } from "../../lib/gsap";

/** Slow drifting color blobs + noise, used behind auth pages and the dashboard. */
const AuroraBackground = ({ className = "fixed inset-0" }) => {
    const scopeRef = useRef(null);

    useGSAP(
        () => {
            const blobs = gsap.utils.toArray(".aurora-blob");
            if (!blobs.length) return undefined;

            return motionOK(() => {
                blobs.forEach((blob, index) => {
                    gsap.to(blob, {
                        x: `+=${index % 2 === 0 ? 40 : -50}`,
                        y: `+=${index % 2 === 0 ? -50 : 30}`,
                        scale: index % 2 === 0 ? 1.12 : 0.92,
                        duration: 18 + index * 3,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                    });
                });
            });
        },
        { scope: scopeRef }
    );

    return (
        <div ref={scopeRef} className={`pointer-events-none z-0 overflow-hidden ${className}`} aria-hidden="true">
            <div className="aurora-blob absolute left-[-10%] top-[-10%] h-[520px] w-[520px] rounded-full bg-cyan-500/10 blur-[120px]" />
            <div className="aurora-blob absolute bottom-[-10%] right-[-10%] h-[460px] w-[460px] rounded-full bg-blue-600/10 blur-[110px]" />
            <div className="aurora-blob absolute left-[55%] top-[40%] h-[320px] w-[320px] rounded-full bg-violet-500/5 blur-[90px]" />
            <div className="noise-bg absolute inset-0" />
        </div>
    );
};

export default AuroraBackground;
