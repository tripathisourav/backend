import { useMemo } from "react";
import { cn } from "../../lib/cn";

/** Deterministic 0..1 pseudo-random value (pure — safe during render). */
function noise(index, salt) {
    const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
    return value - Math.floor(value);
}

function buildParticles(count) {
    return Array.from({ length: count }, (_, index) => ({
        id: index,
        size: 1 + noise(index, 1) * 3,
        left: noise(index, 2) * 100,
        top: noise(index, 3) * 100,
        opacity: 0.02 + noise(index, 4) * 0.08,
        duration: 16 + noise(index, 5) * 18,
        delay: -(noise(index, 6) * 20),
    }));
}

/**
 * Static field of dots. Positioning only — CSS handles the drift so the
 * component stays free of animation logic (parents may animate it with GSAP).
 */
const FloatingParticles = ({ count = 20, className }) => {
    const particles = useMemo(() => buildParticles(count), [count]);

    return (
        <div
            className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
            aria-hidden="true"
        >
            {particles.map((particle) => (
                <span
                    key={particle.id}
                    className="particle-dot absolute rounded-full bg-cyan-300"
                    style={{
                        width: particle.size,
                        height: particle.size,
                        left: `${particle.left}%`,
                        top: `${particle.top}%`,
                        opacity: particle.opacity,
                        filter: "blur(1px)",
                        animationDuration: `${particle.duration}s`,
                        animationDelay: `${particle.delay}s`,
                    }}
                />
            ))}
        </div>
    );
};

export { FloatingParticles };
export default FloatingParticles;
