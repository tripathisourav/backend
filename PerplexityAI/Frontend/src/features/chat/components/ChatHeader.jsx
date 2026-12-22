import { useState, useRef, useEffect } from "react";
import { Menu, Pin } from "lucide-react";
import { cn } from "../../../lib/cn";

/**
 * Chat title bar — 52px, blurred void backdrop, hairline rule.
 * Double-click the title to rename inline (PATCH via parent).
 * The pin control only appears when the thread is pinned.
 */
const ChatHeader = ({ title, chatId, pinned = false, onRename, onTogglePin, onOpenSidebar }) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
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
        <header className="sticky top-0 z-30 h-[52px] shrink-0 border-b border-white/[0.07] bg-[#07080A]/85 backdrop-blur-sm">
            <div className="mx-auto flex h-full w-full max-w-3xl items-center justify-between gap-3 px-4">
                <div className="flex min-w-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={onOpenSidebar}
                        aria-label="Open chat list"
                        className="cursor-pointer rounded-lg p-2 text-[#A1A1AA] transition-colors hover:bg-white/[0.045] hover:text-[#F4F3EF] focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none md:hidden"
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
                                className="w-full rounded-lg border border-white/[0.09] bg-[#08090C] px-2.5 py-1.5 text-sm text-[#F4F3EF] outline-none transition-all placeholder:text-[#52555C] focus:border-[#38BDF8]/50 focus:ring-2 focus:ring-[#38BDF8]/25"
                                placeholder="Chat title"
                            />
                        </form>
                    ) : (
                        <button
                            type="button"
                            onDoubleClick={startEditing}
                            title={chatId ? "Double-click to rename" : undefined}
                            className={cn(
                                "min-w-0 truncate rounded-lg px-1.5 py-1 text-sm font-medium text-zinc-200 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none",
                                chatId && "cursor-pointer"
                            )}
                        >
                            {title || "New conversation"}
                        </button>
                    )}
                </div>

                {pinned && (
                    <button
                        type="button"
                        onClick={onTogglePin}
                        aria-pressed={pinned}
                        aria-label="Unpin chat"
                        title="Unpin chat"
                        className="shrink-0 cursor-pointer rounded-lg p-2 text-[#F59E0B] transition-colors hover:bg-white/[0.045] hover:text-[#FBBF24] focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none"
                    >
                        <Pin className="h-3.5 w-3.5 fill-current" />
                    </button>
                )}
            </div>
        </header>
    );
};

export default ChatHeader;