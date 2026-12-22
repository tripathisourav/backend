import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { LogOut, Plus, Search, X } from "lucide-react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import { gsap, motionOK, useGSAP, EASE, DURATION } from "../../../lib/gsap";
import { cn } from "../../../lib/cn";
import { getInitial, sortChats } from "../../../lib/format";
import { useAuth } from "../../auth/hooks/useAuth";
import { setCurrentChatId } from "../chat.slice";
import { useChatList } from "../hooks/useChatList";
import ChatListItem from "./ChatListItem";

const ROW_ACTION =
    "cursor-pointer rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none";

const SEARCH_DEBOUNCE_MS = 300;

/** Group chats into Pinned, Today, Previous sections with tiny mono headers. */
function groupChats(chats) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const pinned = [];
    const today = [];
    const previous = [];

    for (const chat of chats) {
        if (chat.pinned) {
            pinned.push(chat);
        } else {
            const updated = new Date(chat.lastUpdated).getTime();
            if (updated >= todayStart) {
                today.push(chat);
            } else {
                previous.push(chat);
            }
        }
    }

    const sections = [];
    if (pinned.length) sections.push({ key: "pinned", label: "Pinned", chats: pinned });
    if (today.length) sections.push({ key: "today", label: "Today", chats: today });
    if (previous.length) sections.push({ key: "previous", label: "Previous", chats: previous });

    return sections;
}

/** Chat history rail: new chat, debounced search, pin/rename/delete, logout. */
const ChatSidebar = ({ isOpen = false, onClose, onSelect, onNewChat, activeChatId }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const chats = useSelector((state) => state.chat.chats);
    const currentChatId = useSelector((state) => state.chat.currentChatId);
    const { user, handleLogout } = useAuth();
    const { deleteChat, renameChat, togglePinChat, searchChats } = useChatList();

    const [query, setQuery] = useState("");
    const scopeRef = useRef(null);
    const rowsRef = useRef([]);
    const searchMountedRef = useRef(false);
    const animatedRef = useRef(false);

    // Memoize ordered chats to avoid new array on every render
    const orderedChats = useMemo(() => sortChats(Object.values(chats)), [chats]);
    const highlightChatId = activeChatId ?? currentChatId;
    const sections = useMemo(() => groupChats(orderedChats), [orderedChats]);

    // Debounced server-side search (skips the initial render).
    useEffect(() => {
        if (!searchMountedRef.current) {
            searchMountedRef.current = true;
            return undefined;
        }
        const timer = setTimeout(() => searchChats(query.trim()), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [query, searchChats]);

    // One-time stagger the first time rows appear — use refs, not class selectors
    useGSAP(
        () => {
            if (animatedRef.current) return undefined;
            const rows = rowsRef.current;
            if (!rows.length) return undefined;
            animatedRef.current = true;

            return motionOK(() => {
                gsap.fromTo(
                    rows,
                    { y: 8, opacity: 0 },
                    { y: 0, opacity: 1, duration: DURATION.fast, stagger: 0.025, ease: EASE.out }
                );
            });
        },
        { scope: scopeRef, dependencies: [orderedChats.length] }
    );

    const handleLogoutClick = async () => {
        await handleLogout();
        dispatch(setCurrentChatId(null));
        navigate("/login", { replace: true });
    };

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 md:hidden"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside
                ref={scopeRef}
                aria-label="Chat history"
                className={cn(
                    "fixed inset-y-0 left-0 z-50 flex h-full w-70 flex-col border-r border-white/[0.07] bg-[#0B0D10] transition-transform duration-300 ease-out",
                    "md:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                {/* Top brand block */}
                <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-4">
                    <button
                        type="button"
                        onClick={onNewChat}
                        aria-label="Go to new chat"
                        title="New chat"
                        className="flex cursor-pointer items-center gap-3 rounded-xl text-left transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none"
                    >
                        <BulldogLogo className="h-9 w-9 text-[#F4F3EF]" />
                        <div className="leading-none">
                            <p className="text-[15px] font-semibold tracking-tight text-[#F4F3EF]">OI</p>
                            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.24em] text-[#63666E]">
                                AI Search
                            </p>
                        </div>
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close chat list"
                        className={cn(ROW_ACTION, "md:hidden ml-auto")}
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* New Chat + Search */}
                <div className="space-y-3 p-4 pb-2">
                    {/* New Chat button - solid ivory, no gradient */}
                    <button
                        type="button"
                        onClick={onNewChat}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F4F3EF] px-4 py-2.5 text-sm font-semibold text-[#08090B] transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D10] focus-visible:outline-none"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>New chat</span>
                    </button>

                    {/* Search input */}
                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#63666E]"
                            aria-hidden="true"
                        />
                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search chats"
                            aria-label="Search chats"
                            className="w-full rounded-xl border border-white/[0.08] bg-[#111419] py-2 pr-3 pl-9 text-xs text-[#F4F3EF] placeholder:text-[#52555C] transition-colors focus:border-[#38BDF8]/40 focus:ring-2 focus:ring-[#38BDF8]/20 focus:outline-none"
                        />
                    </div>
                </div>

                {/* Chat list grouped by sections */}
                <div className="custom-scrollbar flex-1 overflow-y-auto px-3 pb-4">
                    {sections.length === 0 && (
                        <p className="px-2 py-6 text-center text-xs text-[#63666E]">
                            {query ? "No chats match that search." : "No chats yet. Start one above."}
                        </p>
                    )}

                    {sections.map((section, sectionIndex) => (
                        <div key={section.key} className="space-y-0.5">
                            {/* Tiny mono uppercase section header */}
                            <p className="px-2 py-2 font-mono text-[9px] font-medium uppercase tracking-[0.24em] text-[#63666E]">
                                {section.label}
                            </p>
                            <ul className="space-y-0.5">
                                {section.chats.map((chat, index) => (
                                    <ChatListItem
                                        key={chat.id}
                                        ref={(el) => {
                                            rowsRef.current[sectionIndex * 100 + index] = el;
                                        }}
                                        chat={chat}
                                        isActive={highlightChatId === chat.id}
                                        onSelect={onSelect}
                                        onRename={renameChat}
                                        onTogglePin={togglePinChat}
                                        onDelete={deleteChat}
                                    />
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom user block */}
                <div className="border-t border-white/[0.06] p-3">
                    <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
                        {/* Monochrome initials avatar (neutral circle) */}
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                            {getInitial(user?.username)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-[#F4F3EF]">
                                {user?.username ?? "OI user"}
                            </p>
                            <p className="truncate font-mono text-[10px] text-[#63666E]">{user?.email ?? ""}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogoutClick}
                            aria-label="Log out"
                            className={cn(ROW_ACTION, "hover:text-[#EF4444]")}
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default ChatSidebar;