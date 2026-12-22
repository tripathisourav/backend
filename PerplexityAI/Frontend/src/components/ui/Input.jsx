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
                    className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-muted"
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
                        "w-full rounded-xl border border-subtle bg-black/40 px-4 py-3 text-sm text-primary placeholder:text-muted/70",
                        "outline-none transition-all duration-200",
                        "focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20",
                        "disabled:cursor-not-allowed disabled:opacity-60",
                        error && "border-danger/60 focus:border-danger/60 focus:ring-danger/20",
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
                <p id={`${inputId}-error`} className="mt-1.5 text-xs text-danger">
                    {error}
                </p>
            )}
        </div>
    );
});

export default Input;
