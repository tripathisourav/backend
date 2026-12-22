import { MessageSquare, Search, Sparkles, Target, Zap } from "lucide-react";

export const APP_NAME = "Oi";
export const APP_TAGLINE = "The watchdog of the internet";

export const SUGGESTED_PROMPTS = [
    {
        icon: Search,
        text: "What happened in tech this week?",
        hint: "Live web search",
        color: "text-cyan-300",
        bg: "bg-cyan-400/10",
    },
    {
        icon: Zap,
        text: "Explain how vector databases work",
        hint: "Deep dive",
        color: "text-amber-300",
        bg: "bg-amber-400/10",
    },
    {
        icon: Target,
        text: "Compare Redis and Postgres for caching",
        hint: "Comparison",
        color: "text-rose-300",
        bg: "bg-rose-400/10",
    },
    {
        icon: Sparkles,
        text: "Draft a launch plan for a side project",
        hint: "Planning",
        color: "text-violet-300",
        bg: "bg-violet-400/10",
    },
    {
        icon: MessageSquare,
        text: "Summarize the latest AI research papers",
        hint: "Research",
        color: "text-blue-300",
        bg: "bg-blue-400/10",
    },
    {
        icon: Zap,
        text: "Write a SQL query to find churned users",
        hint: "Code",
        color: "text-emerald-300",
        bg: "bg-emerald-400/10",
    },
];

export const SIDEBAR_WIDTH = 280;

/** Public client URL used for share links. */
export const CLIENT_URL =
    import.meta.env.VITE_CLIENT_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

export default { APP_NAME, APP_TAGLINE, SUGGESTED_PROMPTS, SIDEBAR_WIDTH, CLIENT_URL };
