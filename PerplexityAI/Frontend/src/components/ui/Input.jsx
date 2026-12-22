import { forwardRef, useId } from "react";
import { cn } from "../../lib/cn";

/** Labelled text input with inline error slot and an optional right-side addon. */
export const Input = forwardRef(function Input(
    { className, label, error, id, rightAddon, ...props },
    ref
) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={inputId}
                    className="mb-2 block font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#63666E]"
                >
                    {label}
                </label>
            )}
            <div className="relative">
                <input
                    ref={ref}
                    id={inputId}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${inputId}-error` : undefined}
                    className={cn(
                        "w-full rounded-xl border border-white/[0.09] bg-[#08090C] px-4 py-3 text-sm text-[#F4F3EF]",
                        "placeholder:text-[#52555C]",
                        "outline-none transition-all duration-200",
                        "focus:border-[#38BDF8]/50 focus:ring-2 focus:ring-[#38BDF8]/25",
                        "disabled:cursor-not-allowed disabled:opacity-60",
                        error && "border-[#EF4444]/60 focus:border-[#EF4444]/60 focus:ring-[#EF4444]/20",
                        rightAddon && "pr-12",
                        className
                    )}
                    {...props}
                />
                {rightAddon && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2">{rightAddon}</div>
                )}
            </div>
            {error && (
                <p id={`${inputId}-error`} className="mt-1.5 text-xs text-[#EF4444]">
                    {error}
                </p>
            )}
        </div>
    );
});

export default Input;

