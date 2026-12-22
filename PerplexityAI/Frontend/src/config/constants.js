import { MessageSquare, Search, Sparkles, Target, Zap } from "lucide-react";

export const APP_NAME = "OI";
export const APP_TAGLINE = "The watchdog of the internet";

export const SUGGESTED_PROMPTS = [
    {
        icon: Search,
        text: "What happened in tech this week?",
        hint: "Live web search",
    },
    {
        icon: Zap,
        text: "How do vector databases work?",
        hint: "Deep dive",
    },
    {
        icon: Target,
        text: "Compare Redis and Postgres for caching",
        hint: "Comparison",
    },
    {
        icon: Sparkles,
        text: "Draft a product launch plan",
        hint: "Planning",
    },
    {
        icon: MessageSquare,
        text: "Summarize latest AI research",
        hint: "Research",
    },
    {
        icon: Zap,
        text: "Write SQL to find churned users",
        hint: "Code",
    },
];

export const SIDEBAR_WIDTH = 280;

/** Public client URL used for share links. */
export const CLIENT_URL =
    import.meta.env.VITE_CLIENT_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

export default { APP_NAME, APP_TAGLINE, SUGGESTED_PROMPTS, SIDEBAR_WIDTH, CLIENT_URL };
