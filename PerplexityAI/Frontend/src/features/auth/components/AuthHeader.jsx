import { forwardRef } from "react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import { cn } from "../../../lib/cn";

/** Brand block shared by every auth form (logo, heading, subtitle). */
const AuthHeader = forwardRef(function AuthHeader({ title, subtitle, className }, ref) {
    return (
        <div ref={ref} className={cn("auth-logo flex flex-col items-center text-center", className)}>
            <div className="relative mb-4">
                <div className="absolute inset-0 rounded-2xl bg-cyan-400/20 blur-xl" aria-hidden="true" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-strong/60 bg-elevated shadow-card">
                    <BulldogLogo className="h-10 w-10" animated />
                </div>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-secondary">{subtitle}</p>}
        </div>
    );
});

export default AuthHeader;
