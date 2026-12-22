import { Check } from "lucide-react";
import { cn } from "../../../lib/cn";
import OiMark from "../../../components/brand/BulldogLogo";

/**
 * Two-column auth shell: refined editorial brand panel on the left (lg+),
 * clean form card on the right. Collapses to a single centered column on mobile.
 * No AuroraBackground, no neon blobs, no mascot.
 */
const AuthLayout = ({ panel = {}, children }) => {
    const {
        eyebrow = "Welcome back",
        title = "Continue your",
        highlight = "research",
        subtitle = "Every thread, citation, and pinned answer stays put. Sign in and keep digging.",
        tags = ["Live search", "Cited answers", "Pinned threads"],
        className,
        cardClassName,
        footer,
    } = panel;

    return (
        <section className="relative min-h-screen bg-void">
            {/* Subtle hairline grid backdrop — CSS only, no images */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.15]"
                style={{
                    backgroundImage:
                        "linear-gradient(to right, var(--color-border-hairline) 1px, transparent 1px), linear-gradient(to bottom, var(--color-border-hairline) 1px, transparent 1px)",
                    backgroundSize: "56px 56px",
                }}
            />

            <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
                {/* Left: Editorial brand panel */}
                <aside className={cn("relative flex flex-col justify-between p-10 lg:p-16", className)}>
                    {/* Brand mark + wordmark */}
                    <div className="flex items-center gap-3">
                        <OiMark className="h-12 w-12" />
                        <span className="text-2xl font-bold tracking-tight text-primary">Oi</span>
                    </div>

                    {/* Eyebrow */}
                    {eyebrow && (
                        <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-muted">
                            {eyebrow}
                        </p>
                    )}

                    {/* Tagline: title + highlight in serif italic */}
                    <div className="mt-6 max-w-sm">
                        <p className="text-4xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-primary">
                            {title}
                            <br />
                            <span className="font-serif italic">{highlight}</span>
                        </p>
                    </div>

                    {/* Subtitle */}
                    {subtitle && (
                        <p className="mt-6 max-w-sm text-base leading-relaxed text-secondary">
                            {subtitle}
                        </p>
                    )}

                    {/* Minimal feature tags */}
                    {tags.length > 0 && (
                        <ul className="mt-10 flex flex-col gap-3 text-sm text-secondary" role="list">
                            {tags.map((tag, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <Check
                                        className={cn(
                                            "shrink-0 mt-0.5 h-4 w-4 text-muted",
                                            "transition-colors duration-200"
                                        )}
                                        aria-hidden="true"
                                    />
                                    <span>{tag}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* Optional footer attribution from panel prop */}
                    {footer && (
                        <p className="text-xs text-muted">{footer}</p>
                    )}
                </aside>

                {/* Right: Clean centered form card */}
                <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:px-0 lg:py-16">
                    <div className={cn(
                        "w-full max-w-md",
                        "rounded-xl border bg-surface-2/60",
                        "border-[var(--color-border-hairline)]",
                        "shadow-[var(--shadow-card)]",
                        "backdrop-blur-sm",
                        cardClassName
                    )}>
                        <div className="p-8 sm:p-10">{children}</div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AuthLayout;