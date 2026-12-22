import { useState, useRef, useEffect } from "react";
import { Menu, Pin, Share2, Copy, MoreHorizontal } from "lucide-react";
import { cn } from "../../../lib/cn";

/**
 * Chat title bar. Double-click the title to rename it inline (PATCH via parent),
 * and toggle the pin from the right-hand controls.
 */
const ChatHeader = ({ title, chatId, pinned = false, onRename, onTogglePin, onOpenSidebar }) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
    const [showPin, setShowPin] = useState(false);
    const [showActions, setShowActions] = useState(false);
    const inputRef = useRef(null);

    const startEditing = () => {
        if (!chatId || !onRename) return;
        setDraft(title ?? "");
        setEditing(true);
    };

    const commit = async () => {
        const nextTitle = draft.trim();
        setEditing(false);
        if (nextTitle && nextTitle !== title) await onRename(nextTitle);
    };

    useEffect(() => {
        if (editing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [editing]);

    return (
        <header
            className="sticky top-0 z-30 shrink-0 h-[52px] max-h-[56px] border-b border-subtle"
            style={{
                background: "rgba(9, 10, 12, 0.85)",
                backdropFilter: "blur(4px)",
                WebkitBackdropFilter: "blur(4px)",
            }}
        >
            <div className="mx-auto flex h-full w-full max-w-3xl items-center justify-between gap-3 px-4">
                <div className="flex min-w-0 items-center gap-2.5">
                    <button
                        type="button"
                        onClick={onOpenSidebar}
                        aria-label="Open chat list"
                        className="rounded-lg p-2 text-secondary transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none md:hidden"
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    {editing ? (
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                commit();
                            }}
                            className="min-w-0 flex-1"
                        >
                            <input
                                ref={inputRef}
                                autoFocus
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                onBlur={commit}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") commit();
                                    if (event.key === "Escape") setEditing(false);
                                }}
                                maxLength={80}
                                aria-label="Chat title"
                                className="w-full rounded-lg border border-cyan-400/40 bg-black/40 px-2.5 py-1.5 text-sm text-primary outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400 transition-all"
                                placeholder="Chat title"
                            />
                        </form>
                    ) : (
                        <button
                            type="button"
                            onDoubleClick={startEditing}
                            title={chatId ? "Double-click to rename" : undefined}
                            className="min-w-0 truncate rounded-lg px-1.5 py-1 text-sm font-medium text-secondary transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none"
                        >
                            {title || "New conversation"}
                        </button>
                    )}

                    <div
                        className="relative"
                        onMouseEnter={() => setShowPin(true)}
                        onMouseLeave={() => setShowPin(false)}
                    >
                        {pinned && (
                            <Pin
                                className="h-3.5 w-3.5 shrink-0 text-ivory fill-ivory"
                                aria-label="Pinned"
                            />
                        )}
                        {!pinned && showPin && (
                            <button
                                type="button"
                                onClick={onTogglePin}
                                disabled={!chatId}
                                aria-label="Pin chat"
                                className="rounded-lg p-1.5 text-muted/60 transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Pin className="h-3.5 w-3.5 text-muted" />
                            </button>
                        )}
                    </div>
                </div>

                <div
                    className="flex shrink-0 items-center gap-1"
                    onMouseEnter={() => setShowActions(true)}
                    onMouseLeave={() => setShowActions(false)}
                >
                    {showActions && (
                        <>
                            <button
                                type="button"
                                aria-label="Share chat"
                                className="rounded-lg p-2 text-muted/60 transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none"
                            >
                                <Share2 className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                aria-label="Copy link"
                                className="rounded-lg p-2 text-muted/60 transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none"
                            >
                                <Copy className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                aria-label="More actions"
                                className="rounded-lg p-2 text-muted/60 transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none"
                            >
                                <MoreHorizontal className="h-4 w-4" />
                            </button>
                        </>
                    )}
                    <button
                        type="button"
                        onClick={onTogglePin}
                        disabled={!chatId}
                        aria-pressed={pinned}
                        aria-label={pinned ? "Unpin chat" : "Pin chat"}
                        className="rounded-lg p-2 text-muted/60 transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Pin
                            className={cn(
                                "h-4 w-4",
                                pinned && "fill-ivory text-ivory"
                            )}
                        />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default ChatHeader;