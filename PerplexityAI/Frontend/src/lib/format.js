/**
 * Framework-free formatters. Kept outside components so render stays pure
 * (React Compiler flags `new Date()` / `Math.random()` inside components).
 */

/** "Mar 4" style short date. */
export function formatDate(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** "Mar 4, 2026" style long date. */
export function formatLongDate(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

/** Extracts a readable hostname from a URL. */
export function getDomain(url) {
    if (!url) return "";
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return "";
    }
}

/** First character of a name, uppercased. */
export function getInitial(name, fallback = "Y") {
    const text = String(name ?? "").trim();
    return text ? text.charAt(0).toUpperCase() : fallback;
}

/** Shortens long text for previews. */
export function truncate(text, max = 140) {
    const value = String(text ?? "");
    return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}

/** Sorts chats pinned-first, then by most recent activity. */
export function sortChats(chats) {
    return [...chats].sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
    });
}
