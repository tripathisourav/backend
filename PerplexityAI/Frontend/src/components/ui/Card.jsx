import { cn } from "../../lib/cn";

/**
 * Form / panel surface: near-black plate (#0D0F13) with a hairline border,
 * a subtle inset top highlight and a deep drop shadow.
 */
export const Card = ({ className, children, ...props }) => (
    <div
        className={cn(
            "relative rounded-2xl border border-white/[0.08] bg-[#0D0F13]",
            "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_24px_60px_-24px_rgba(0,0,0,0.9),0_2px_10px_-4px_rgba(0,0,0,0.6)]",
            className
        )}
        {...props}
    >
        {children}
    </div>
);

export default Card;

