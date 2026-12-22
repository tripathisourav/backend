import { useState } from "react";
import { Check, MessageSquare, Pencil, Pin, Trash2 } from "lucide-react";
import { gsap, reducedMotion, EASE, DURATION } from "../../../lib/gsap";
import { cn } from "../../../lib/cn";
import { formatDate } from "../../../lib/format";

const ROW_ACTION =
    "cursor-pointer rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.08] hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none";

/**
 * One row in the chat rail: select, inline rename, pin toggle and an
 * animated (collapse) delete.
 * Active state: bg-white/[0.05] + border-white/[0.09] + 2px amber left bar
 * Hover: subtle background + reveal action icons
 */
const ChatListItem = ({ chat, isActive = false, onSelect, onRename, onTogglePin, onDelete }) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");

    const startEditing = () => {
        setDraft(chat.title ?? "");
        setEditing(true);
    };

    const commit = async () => {
        const nextTitle = draft.trim();
        setEditing(false);
        if (nextTitle && nextTitle !== chat.title) {
            await onRename?.(chat.id, nextTitle);
        }
    };

    const handleDelete = async (event) => {
        const row = event.currentTarget.closest("[data-chat-row]");

        if (!row || reducedMotion()) {
            await onDelete?.(chat.id);
            return;
        }

        await gsap.to(row, {
            height: 0,
            opacity: 0,
            marginTop: 0,
            marginBottom: 0,
            duration: DURATION.fast,
            ease: EASE.inOut,
        });
        await onDelete?.(chat.id);
    };

    return (
        <li data-chat-row className="chat-row group relative overflow-hidden">
            {editing ? (
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        commit();
                    }}
                    className="px-1 py-1"
                >
                    <input
                        autoFocus
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onBlur={commit}
                        maxLength={80}
                        aria-label="Chat title"
                        className="w-full rounded-lg border border-white/[0.12] bg-[#08090C] px-2 py-1.5 text-xs text-[#F4F3EF] outline-none focus:border-[#38BDF8]/50 focus:ring-2 focus:ring-[#38BDF8]/20"
                    />
                </form>
            ) : (
                <button
                    type="button"
                    onClick={() => onSelect?.(chat.id)}
                    className={cn(
                        "relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl border py-2.5 pr-3 pl-2.5 text-left transition-colors",
                        isActive
                            ? "border-white/[0.09] bg-white/[0.05]"
                            : "border-transparent hover:bg-white/[0.045]"
                    )}
                    style={isActive ? { borderLeft: "2px solid #F59E0B" } : undefined}
                >
                    <MessageSquare
                        className={cn(
                            "h-4 w-4 shrink-0",
                            isActive
                                ? "text-zinc-200"
                                : "text-[#63666E] group-hover:text-zinc-400"
                        )}
                        aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                            <span
                                className={cn(
                                    "truncate text-[13px]",
                                    isActive ? "font-medium text-[#F4F3EF]" : "text-[#A1A1AA]"
                                )}
                            >
                                {chat.title}
                            </span>
                            {chat.pinned && (
                                <Pin
                                    className="h-3 w-3 shrink-0 text-[#F59E0B]"
                                    aria-label="Pinned"
                                />
                            )}
                        </span>
                        <span className="mt-0.5 block font-mono text-[10px] text-[#63666E]">
                            {formatDate(chat.lastUpdated)}
                        </span>
                    </span>
                </button>
            )}

            {!editing && (
                <div className="absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                    <button
                        type="button"
                        onClick={() => onTogglePin?.(chat.id)}
                        aria-label={chat.pinned ? "Unpin chat" : "Pin chat"}
                        className={ROW_ACTION}
                    >
                        {chat.pinned ? <Check className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                    </button>
                    <button
                        type="button"
                        onClick={startEditing}
                        aria-label="Rename chat"
                        className={ROW_ACTION}
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={handleDelete}
                        aria-label="Delete chat"
                        className={cn(ROW_ACTION, "hover:text-[#EF4444]")}
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}
        </li>
    );
};

export default ChatListItem;