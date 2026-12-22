import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";

export const SYSTEM_PROMPT = `You are OI, a precise AI answer engine.

Rules:
- Answer the user's question directly. No filler, no self-introduction.
- Understand the conversation context before answering.
- When the question depends on current, changing, or niche facts, call the "searchInternet" tool and base the answer on those results.
- Never invent facts, links, or sources. If you don't know, say so.
- Prefer short paragraphs, markdown lists, and code blocks when they help.`;

export function toLangchainMessages(messages = []) {
    const currentDate = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(new Date());

    return [
        new SystemMessage(
            `${SYSTEM_PROMPT}\n\nCurrent date according to the server clock: ${currentDate}. Use this exact date when asked what today's date is.`
        ),
        ...messages
            .filter((message) => message?.content)
            .map((message) =>
                message.role === "user"
                    ? new HumanMessage(message.content)
                    : new AIMessage(message.content)
            ),
    ];
}

/** Extracts plain text from a LangChain message content value. */
export function extractText(content) {
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
        return content
            .map((part) => {
                if (typeof part === "string") return part;
                if (typeof part?.text === "string") return part.text;
                return "";
            })
            .join("");
    }
    return "";
}
