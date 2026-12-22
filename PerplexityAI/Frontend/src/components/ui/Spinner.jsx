import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

/** Small inline loading spinner. */
export const Spinner = ({ className, label = "Loading" }) => (
    <Loader2 className={cn("h-4 w-4 animate-spin text-cyan-400", className)} aria-label={label} />
);

export default Spinner;
