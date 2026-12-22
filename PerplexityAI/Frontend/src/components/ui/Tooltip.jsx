import { cn } from "../../lib/cn";

/**
 * Hover/focus tooltip. CSS-only (opacity + pointer events) so it needs no portal
 * or positioning library.
 */
export const Tooltip = ({ content, children, side = "top", className }) => (
    <span className="group/tooltip relative inline-flex">
        {children}
        <span
            role="tooltip"
            className={cn(
                "pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md border border-subtle bg-surface px-2 py-1",
                "text-[11px] font-medium text-secondary opacity-0 shadow-lg shadow-black/40",
                "transition-opacity duration-150 group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100",
                side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
                className
            )}
        >
            {content}
        </span>
    </span>
);

export default Tooltip;
