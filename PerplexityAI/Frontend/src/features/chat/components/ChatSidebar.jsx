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
    "rounded-md p-1.5 text-muted transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none cursor-pointer";

const SEARCH_DEBOUNCE_MS = 300;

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
                    { y: 0, opacity: 1, duration: DURATION.fast, stagger: 0.03, ease: EASE.out }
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
                    "fixed inset-y-0 left-0 z-50 flex h-full w-[280px] flex-col border-r border-subtle bg-surface/95 transition-transform duration-300 ease-out",
                    "md:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex items-center justify-between gap-2 border-b border-subtle p-4">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div
                                className="absolute inset-0 rounded-xl bg-cyan-400/20 blur-md"
                                aria-hidden="true"
                            />
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-strong/60 bg-elevated">
                                <BulldogLogo className="h-7 w-7" />
                            </div>
                        </div>
                        <div>
                            <p className="text-lg font-bold tracking-tight text-primary">Oi</p>
                            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted">
                                AI Search
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close chat list"
                        className={cn(ROW_ACTION, "md:hidden")}
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="space-y-3 p-4 pb-2">
                    <button
                        type="button"
                        onClick={onNewChat}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-4 py-2.5 text-sm font-semibold text-black shadow-lg shadow-cyan-500/15 transition-all hover:shadow-cyan-500/25 focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none cursor-pointer"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        New chat
                    </button>

                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
                            aria-hidden="true"
                        />
                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search chats"
                            aria-label="Search chats"
                            className="w-full rounded-xl border border-subtle bg-black/40 py-2 pr-3 pl-9 text-xs text-primary placeholder:text-muted focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
                        />
                    </div>
                </div>

                <div className="custom-scrollbar flex-1 overflow-y-auto px-3 pb-4">
                    <p className="px-2 py-2 text-[11px] font-bold uppercase tracking-widest text-muted">
                        Recent
                    </p>

                    {orderedChats.length === 0 && (
                        <p className="px-2 py-6 text-center text-xs text-muted">
                            {query ? "No chats match that search." : "No chats yet. Start one above."}
                        </p>
                    )}

                    <ul className="space-y-0.5">
                        {orderedChats.map((chat, index) => (
                            <ChatListItem
                                key={chat.id}
                                ref={(el) => { rowsRef.current[index] = el; }}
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

                <div className="border-t border-subtle p-3">
                    <div className="flex items-center gap-2.5 rounded-xl border border-subtle bg-white/[0.03] px-3 py-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-bold text-white">
                            {getInitial(user?.username)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-primary">
                                {user?.username ?? "Oi user"}
                            </p>
                            <p className="truncate text-[11px] text-muted">{user?.email ?? ""}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogoutClick}
                            aria-label="Log out"
                            className={cn(ROW_ACTION, "hover:text-red-400")}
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

