import { Check } from "lucide-react";
import { cn } from "../../lib/cn";
import BulldogLogo from "./BulldogLogo";

/**
 * Left-hand auth panel: grid backdrop, aurora glow, brand block and tag list.
 * Purely presentational — the auth pages own the form on the right.
 */
const ScanPanel = ({ eyebrow, title, highlight, subtitle, tags = [], className }) => (
    <aside
        className={cn(
            "relative hidden overflow-hidden border-r border-subtle bg-surface/40 p-10 lg:flex lg:flex-col lg:justify-between",
            className
        )}
    >
        {/* grid backdrop */}
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
                backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
                backgroundSize: "42px 42px",
                maskImage: "radial-gradient(ellipse at 30% 20%, black 35%, transparent 75%)",
                WebkitMaskImage: "radial-gradient(ellipse at 30% 20%, black 35%, transparent 75%)",
            }}
        />
        {/* aurora glow */}
        <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/4 h-[360px] w-[360px] rounded-full bg-cyan-500/15 blur-[110px]"
        />
        <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 bottom-0 h-[320px] w-[320px] rounded-full bg-blue-600/15 blur-[110px]"
        />

        <div className="relative flex items-center gap-3">
            <div className="relative">
                <div className="absolute inset-0 rounded-xl bg-cyan-400/25 blur-md" aria-hidden="true" />
                <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-strong/60 bg-elevated">
                    <BulldogLogo className="h-8 w-8" />
                </div>
            </div>
            <div>
                <p className="text-lg font-bold tracking-tight text-primary">Oi</p>
                <p className="text-[11px] font-medium uppercase tracking-widest text-muted">AI Search</p>
            </div>
        </div>

        <div className="relative max-w-md">
            {eyebrow && (
                <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-subtle bg-white/[0.03] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
                    {eyebrow}
                </p>
            )}
            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-primary">
                {title}{" "}
                {highlight && (
                    <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                        {highlight}
                    </span>
                )}
            </h1>
            {subtitle && <p className="mt-4 text-sm leading-relaxed text-secondary">{subtitle}</p>}
        </div>

        {tags.length > 0 && (
            <ul className="relative flex flex-wrap gap-2">
                {tags.map((tag) => (
                    <li
                        key={tag}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-elevated/60 px-3 py-1.5 text-xs text-secondary"
                    >
                        <Check className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                        {tag}
                    </li>
                ))}
            </ul>
        )}
    </aside>
);

export { ScanPanel };
export default ScanPanel;
