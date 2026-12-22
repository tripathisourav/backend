import { Copy, RefreshCw, Share2 } from "lucide-react";
import { toast } from "sonner";
import { CLIENT_URL } from "../../../config/constants";

const ACTION_CLASS =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-zinc-500 transition-colors hover:bg-white/[0.045] hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

/** Copy / regenerate / share controls under an AI answer. */
const MessageActions = ({ content, chatId, isLast, isStreaming, onRegenerate }) => {
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(content ?? "");
            toast.success("Copied");
        } catch {
            toast.error("Could not copy the answer");
        }
    };

    const handleShare = async () => {
        const url = `${CLIENT_URL}/chat/${chatId}`;
        try {
            await navigator.clipboard.writeText(url);
            toast.success("Link copied");
        } catch {
            toast.error("Could not copy the link");
        }
    };

    return (
        <div className="mt-2 flex items-center gap-0.5">
            <button type="button" onClick={handleCopy} className={ACTION_CLASS}>
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copy
            </button>

            {isLast && (
                <button
                    type="button"
                    onClick={onRegenerate}
                    disabled={isStreaming}
                    className={ACTION_CLASS}
                >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    Regenerate
                </button>
            )}

            <button
                type="button"
                onClick={handleShare}
                disabled={!chatId}
                className={ACTION_CLASS}
            >
                <Share2 className="h-3 w-3" aria-hidden="true" />
                Share
            </button>
        </div>
    );
};

export default MessageActions;
