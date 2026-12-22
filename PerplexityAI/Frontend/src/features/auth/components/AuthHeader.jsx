import { forwardRef } from "react";
import OiMark from "../../../components/brand/BulldogLogo";
import { cn } from "../../../lib/cn";

/** Brand block shared by every auth form (logo, heading, subtitle). */
const AuthHeader = forwardRef(function AuthHeader({ title, subtitle, className }, ref) {
    return (
        <div ref={ref} className={cn("auth-logo flex flex-col items-center text-center", className)}>
            <div className="mb-4">
                <OiMark className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-secondary">{subtitle}</p>}
        </div>
    );
});

export default AuthHeader;
