import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

const VARIANTS = {
    primary:
        "bg-gradient-to-r from-cyan-400 to-blue-600 font-semibold text-black shadow-lg shadow-cyan-500/20 hover:from-cyan-300 hover:to-blue-500 hover:shadow-cyan-500/30",
    ghost: "bg-transparent text-secondary hover:bg-hover hover:text-primary",
    outline: "border border-strong bg-transparent text-primary hover:border-cyan-400/40 hover:bg-hover",
    danger: "bg-danger text-white shadow-lg shadow-danger/20 hover:bg-danger/90",
};

const SIZES = {
    sm: "h-8 gap-1.5 rounded-lg px-3 text-xs",
    md: "h-10 gap-2 rounded-xl px-4 text-sm",
    lg: "h-12 gap-2 rounded-xl px-6 text-base",
};

/** Primary action button with gradient/outline/ghost/danger variants. */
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
                "focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-void",
                "disabled:cursor-not-allowed disabled:opacity-60",
                VARIANTS[variant] ?? VARIANTS.primary,
                SIZES[size] ?? SIZES.md,
                className
            )}
            {...props}
        >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {children}
        </button>
    );
});

export default Button;
