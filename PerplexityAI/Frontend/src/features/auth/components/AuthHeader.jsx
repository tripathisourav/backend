import { forwardRef } from "react";
import OiMark from "../../../components/brand/BulldogLogo";
import { cn } from "../../../lib/cn";

/** Brand block shared by every auth form (emblem, heading, subtitle). */
const AuthHeader = forwardRef(function AuthHeader({ title, subtitle, className }, ref) {
    return (
        <div ref={ref} className={cn("auth-logo flex flex-col items-center text-center", className)}>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111419] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
                <OiMark className="h-7 w-7 text-[#F4F3EF]" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#F4F3EF] sm:text-[28px]">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{subtitle}</p>}
        </div>
    );
});

export default AuthHeader;
