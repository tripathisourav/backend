import { cn } from "../../lib/cn";

/** Shimmering placeholder bar used while data loads. */
export const Skeleton = ({ className, ...props }) => (
    <div
        aria-hidden="true"
        className={cn("animate-pulse rounded-md border border-subtle bg-white/[0.06]", className)}
        {...props}
    />
);

export default Skeleton;
