import { Check } from "lucide-react";
import { cn } from "../../../lib/cn";
import OiMark from "../../../components/brand/BulldogLogo";

/**
 * Two-column auth shell: huge faint emblem watermark behind an editorial brand
 * panel on the left (lg+), form card on the right. Collapses to a single
 * centered column on mobile. No aurora blobs, no mascot.
 */
const AuthLayout = ({ panel = {}, children }) => {
    const {
        eyebrow = "Welcome back",
        title = "Continue your",
        highlight = "research",
        subtitle = "Every thread, citation, and pinned answer stays put. Sign in and keep digging.",
        tags = ["Live web search", "Cited answers", "Pinned threads"],
        className,
        footer,
    } = panel;

    return (
        <section className="relative min-h-screen overflow-hidden bg-[#07080A]">
            {/* Subtle hairline grid backdrop — CSS only, no images */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.5]"
                style={{
                    backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.028) 1px, transparent 1px)",
                    backgroundSize: "56px 56px",
                }}
            />

            <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
                {/* Left: Editorial brand panel */}
                <aside className={cn("relative flex flex-col justify-between overflow-hidden p-10 lg:p-16", className)}>
                    {/* Faint emblem watermark */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 -left-16 -translate-y-1/2 text-[#F4F3EF] opacity-[0.06]"
                    >
                        <OiMark className="h-[380px] w-[380px]" />
                    </div>

                    {/* Brand block */}
                    <div className="relative flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111419]">
                            <OiMark className="h-7 w-7 text-[#F4F3EF]" />
                        </div>
                        <div className="leading-none">
                            <span className="block text-xl font-bold tracking-tight text-[#F4F3EF]">OI</span>
                            <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.28em] text-[#63666E]">
                                AI Search
                            </span>
                        </div>
                    </div>

                    {/* Eyebrow */}
                    {eyebrow && (
                        <p className="relative mt-8 font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#63666E]">
                            {eyebrow}
                        </p>
                    )}

                    {/* Tagline: title + highlight in serif italic */}
                    <div className="relative mt-6 max-w-sm">
                        <p className="text-4xl leading-[1.1] font-semibold tracking-tight text-[#F4F3EF] sm:text-5xl">
                            {title}
                            <br />
                            <span className="font-serif italic font-normal">{highlight}</span>
                        </p>
                    </div>

                    {/* Subtitle */}
                    {subtitle && (
                        <p className="relative mt-6 max-w-sm text-[15px] leading-relaxed text-[#A1A1AA]">
                            {subtitle}
                        </p>
                    )}

                    {/* Feature list */}
                    {tags.length > 0 && (
                        <ul className="relative mt-10 flex flex-col gap-3 text-sm text-[#A1A1AA]" role="list">
                            {tags.map((tag, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <Check
                                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]"
                                        aria-hidden="true"
                                    />
                                    <span>{tag}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* Optional footer attribution from panel prop */}
                    {footer && <p className="relative font-mono text-[11px] text-[#63666E]">{footer}</p>}
                </aside>

                {/* Right: form card (the Card inside each page owns the panel look) */}
                <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:px-0 lg:py-16">
                    <div className="w-full max-w-md">{children}</div>
                </div>
            </div>
        </section>
    );
};

export default AuthLayout;
