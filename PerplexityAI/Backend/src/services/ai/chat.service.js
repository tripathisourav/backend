import { agent } from "./agent.service.js";
import { ANSWER_MODEL_NAME } from "./models.js";
import { extractText, toLangchainMessages } from "./messages.js";
import { mergeSources, parseToolPayload, toSources } from "./sources.js";

/** Non-streaming answer generation (fallback path). */
export async function generateResponse(messages) {
    const response = await agent.invoke({
        messages: toLangchainMessages(messages),
    });

    const last = response?.messages?.[response.messages.length - 1];
    return extractText(last?.content);
}

/** Yields `{ chunk, metadata }` from the LangChain agent in message mode. */
export async function* defaultStream(messages) {
    const stream = await agent.stream(
        { messages: toLangchainMessages(messages) },
        { streamMode: "messages" }
    );

    for await (const item of stream) {
        if (Array.isArray(item)) {
            const [chunk, metadata] = item;
            yield { chunk, metadata };
        } else {
            yield { chunk: item, metadata: null };
        }
    }
}

function readToolCalls(chunk) {
    const calls = [];

    for (const call of chunk?.tool_calls ?? []) {
        if (call?.name) calls.push({ id: call.id, name: call.name, args: call.args });
    }

    for (const raw of chunk?.tool_call_chunks ?? []) {
        if (raw?.name) calls.push({ id: raw.id, name: raw.name, args: raw.args });
    }

    return calls;
}

function readQuery(args) {
    if (!args) return "";
    if (typeof args === "object") return String(args.query ?? "");
    if (typeof args === "string") {
        try {
            return String(JSON.parse(args)?.query ?? "");
        } catch {
            const match = args.match(/"query"\s*:\s*"([^"]*)/);
            return match ? match[1] : "";
        }
    }
    return "";
}

/**
 * Streams an agent answer and reports progress through `emit`.
 * Emits: "token" { content }, "tool" { name, query }.
 * Returns: { text, sources }.
 *
 * @param {{ messages: Array<{role: string, content: string}>, emit?: (event: string, data: object) => void, streamer?: Function, signal?: AbortSignal }} options
 */
export async function streamAnswer({
    messages,
    emit = () => {},
    streamer = defaultStream,
    signal,
}) {
    let text = "";
    let sources = [];
    const seenTools = new Set();

    for await (const item of streamer(messages)) {
        if (signal?.aborted) break;

        const chunk = item?.chunk ?? item;
        const type = typeof chunk?.getType === "function" ? chunk.getType() : chunk?.type;

        if (type === "tool") {
            const payload = parseToolPayload(extractText(chunk?.content));
            if (payload) sources = mergeSources(sources, toSources(payload));
            continue;
        }

        for (const call of readToolCalls(chunk)) {
            const key = call.id || `${call.name}:${readQuery(call.args)}`;
            if (seenTools.has(key)) continue;
            seenTools.add(key);
            emit("tool", { name: call.name, query: readQuery(call.args) });
        }

        const piece = extractText(chunk?.content);
        if (piece) {
            text += piece;
            emit("token", { content: piece });
        }
    }

    return { text: text.trim(), sources };
}

export { ANSWER_MODEL_NAME };
