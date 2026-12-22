import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

const VARIANTS = {
    primary:
        "bg-[#F4F3EF] text-[#08090B] font-semibold hover:bg-white focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]",
    ivory:
        "bg-[#F4F3EF] text-[#08090B] font-semibold hover:bg-white focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]",
    ghost: "bg-transparent text-[#A1A1AA] hover:bg-white/[0.045] hover:text-[#F4F3EF]",
    outline:
        "border border-white/[0.10] bg-transparent text-[#F4F3EF] hover:border-white/[0.18] hover:bg-white/[0.045]",
    danger:
        "bg-[#EF4444] text-white font-semibold hover:bg-[#DC2626] focus-visible:ring-2 focus-visible:ring-[#EF4444]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]",
};

const SIZES = {
    sm: "h-8 gap-1.5 rounded-lg px-3 text-xs",
    md: "h-10 gap-2 rounded-xl px-4 text-sm",
    lg: "h-12 gap-2 rounded-xl px-6 text-[15px]",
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
                "inline-flex cursor-pointer select-none items-center justify-center whitespace-nowrap outline-none transition-all duration-200",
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