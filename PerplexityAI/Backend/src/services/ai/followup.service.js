import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { mistralModel } from "./models.js";
import { extractText } from "./messages.js";
import { cacheGet, cacheSet } from "./cache.js";

const FOLLOWUP_SYSTEM_PROMPT = `You suggest follow-up questions for an AI answer engine.
Given the assistant's latest answer, reply with a JSON array of exactly 3 short questions (max 12 words each).
Only the JSON array. No prose, no markdown fences.`;

/** Extracts a JSON string array from a raw model response. */
export function parseFollowupArray(raw) {
    if (!raw) return [];

    const start = raw.indexOf("[");
    const end = raw.lastIndexOf("]");
    if (start === -1 || end === -1 || end <= start) return [];

    try {
        const parsed = JSON.parse(raw.slice(start, end + 1));
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter((item) => typeof item === "string")
            .map((item) => item.replace(/\s+/g, " ").trim())
            .filter((item) => item.length > 0 && item.length <= 120)
            .slice(0, 3);
    } catch {
        return [];
    }
}

export async function generateFollowups(answer) {
    const answerText = String(answer ?? "").trim();
    if (!answerText) return [];

    const cacheKey = `followups:${answerText.slice(-400)}`;
    const cached = cacheGet(cacheKey);
    if (cached) return cached;

    try {
        const response = await mistralModel.invoke([
            new SystemMessage(FOLLOWUP_SYSTEM_PROMPT),
            new HumanMessage(answerText.slice(0, 4000)),
        ]);

        const followups = parseFollowupArray(extractText(response?.content));
        if (followups.length > 0) cacheSet(cacheKey, followups);
        return followups;
    } catch (error) {
        console.error("Failed to generate follow-ups:", error.message);
        return [];
    }
}

export default generateFollowups;
