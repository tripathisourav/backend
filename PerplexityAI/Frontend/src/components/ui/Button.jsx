import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

const VARIANTS = {
    primary:
        "bg-cta-bg text-cta-text font-semibold shadow-lg shadow-black/10 hover:bg-cta-hover hover:shadow-black/20 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-void",
    ghost: "bg-transparent text-secondary hover:bg-hover hover:text-primary",
    outline:
        "border border-border-hairline bg-transparent text-primary hover:border-accent/40 hover:bg-hover",
    danger:
        "bg-semantic-error-text text-white font-semibold shadow-lg shadow-semantic-error-text/20 hover:bg-semantic-error-text/90 focus-visible:ring-2 focus-visible:ring-semantic-error-text/60 focus-visible:ring-offset-2 focus-visible:ring-offset-void",
};

const SIZES = {
    sm: "h-8 gap-1.5 rounded-lg px-3 text-xs",
    md: "h-10 gap-2 rounded-xl px-4 text-sm",
    lg: "h-12 gap-2 rounded-xl px-6 text-base",
};

/** Primary action button with solid/ghost/outline/danger variants. */
export const Button = forwardRef(function Button(
    {
        children,
        className,
        variant = "primary",
        size = "md",
        loading = false,
        disabled = false,
        type = "button",
        ...props
    },
    ref
) {
    return (
        <button
            ref={ref}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={cn(
                "inline-flex select-none items-center justify-center whitespace-nowrap outline-none transition-all duration-200",
                "disabled:cursor-not-allowed disabled:opacity-60",
                VARIANTS[variant] ?? VARIANTS.primary,
                SIZES[size] ?? SIZES.md,
                className
            )}
            {...props}
        >
            {loading && (
                <Loader2
                    className="h-4 w-4 animate-spin text-accent"
                    aria-hidden="true"
                />
            )}
            {children}
        </button>
    );
});

export default Button;