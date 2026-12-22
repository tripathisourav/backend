import { cn } from "../../lib/cn";

/** Translucent surface used for auth forms, modals and chat panels. */
export const Card = ({ className, children, ...props }) => (
    <div
        className={cn("rounded-xl border border-border-hairline bg-surface-2/80 shadow-card", className)}
        {...props}
    >
        {children}
    </div>
);

export default Card;
