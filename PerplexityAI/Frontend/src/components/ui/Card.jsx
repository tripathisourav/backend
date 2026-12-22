import { cn } from "../../lib/cn";

/** Translucent surface used for auth forms, modals and chat panels. */
export const Card = ({ className, children, ...props }) => (
    <div
        className={cn("rounded-xl border border-subtle bg-elevated/60 backdrop-blur-xl", className)}
        {...props}
    >
        {children}
    </div>
);

export default Card;
