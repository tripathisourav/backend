import { useState } from "react";
import { Menu, Pin } from "lucide-react";
import { cn } from "../../../lib/cn";

/**
 * Chat title bar. Double-click the title to rename it inline (PATCH via parent),
 * and toggle the pin from the right-hand controls.
 */
const ChatHeader = ({ title, chatId, pinned = false, onRename, onTogglePin, onOpenSidebar }) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");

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

    return (
        <header className="sticky top-0 z-30 shrink-0 border-b border-subtle bg-void/70 px-4 py-3 backdrop-blur-2xl">
            <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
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
                                autoFocus
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                onBlur={commit}
                                maxLength={80}
                                aria-label="Chat title"
                                className="w-full rounded-lg border border-cyan-400/40 bg-black/40 px-2.5 py-1 text-sm text-primary outline-none"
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

                    {pinned && (
                        <Pin className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-label="Pinned" />
                    )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                    <button
                        type="button"
                        onClick={onTogglePin}
                        disabled={!chatId}
                        aria-pressed={pinned}
                        aria-label={pinned ? "Unpin chat" : "Pin chat"}
                        className="rounded-lg p-2 text-muted transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Pin className={cn("h-4 w-4", pinned && "fill-cyan-400/30 text-cyan-400")} />
                    </button>

                    <span className="hidden items-center gap-1.5 rounded-full border border-subtle bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-muted sm:inline-flex">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                        Online
                    </span>
                </div>
            </div>
        </header>
    );
};

export default ChatHeader;
