import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { mistralModel } from "./models.js";
import { extractText } from "./messages.js";

const TITLE_SYSTEM_PROMPT = `You write short titles for chat conversations.
Reply with 2-5 words capturing the topic.
No quotes, no markdown, no trailing punctuation, no explanation.`;

/** Deterministic fallback used when the model call fails. */
export function fallbackTitle(message = "") {
    const words = String(message).replace(/\s+/g, " ").trim().split(" ").slice(0, 6);
    const title = words.join(" ").replace(/[.,!?;:]+$/, "");
    return title ? title.charAt(0).toUpperCase() + title.slice(1) : "New Chat";
}

/** Removes quotes, newlines and stray punctuation from a generated title. */
export function cleanTitle(raw) {
    if (!raw) return "";

    return String(raw)
        .replace(/\s+/g, " ")
        .replace(/^["'`*#\s]+|["'`*\s]+$/g, "")
        .replace(/[.。!?]+$/g, "")
        .trim()
        .slice(0, 100);
}

export async function generateChatTitle(message) {
    try {
        const response = await mistralModel.invoke([
            new SystemMessage(TITLE_SYSTEM_PROMPT),
            new HumanMessage(message),
        ]);

        const title = cleanTitle(extractText(response?.content));
        return title || fallbackTitle(message);
    } catch (error) {
        console.error("Failed to generate chat title:", error.message);
        return fallbackTitle(message);
    }
}

export default generateChatTitle;
