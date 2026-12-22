/**
 * Server-Sent Events helpers shared by the streaming chat hook.
 * Kept dependency-free so it can be unit tested outside the browser.
 */

/** Splits a raw SSE frame into `{ event, data }` (null for comments/pings). */
export function parseSseFrame(frame) {
    let event = "message";
    const dataLines = [];

    for (const line of frame.split("\n")) {
        if (!line || line.startsWith(":")) continue;
        if (line.startsWith("event:")) {
            event = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
            dataLines.push(line.slice(5).trim());
        }
    }

    if (!dataLines.length) return null;

    try {
        return { event, data: JSON.parse(dataLines.join("\n")) };
    } catch {
        return null;
    }
}

/**
 * Consumes a `fetch` streaming response, dispatching every SSE event to
 * `handlers`. `error` events are re-thrown so callers can surface them.
 *
 * @returns {Promise<{ finished: boolean }>} `finished` is true when a `done`
 * event was received (false when the socket closed early).
 */
export async function consumeSseStream(response, handlers = {}) {
    if (!response?.body) {
        throw new Error("Streaming is not supported in this browser.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finished = false;

    const handleFrame = (frame) => {
        const parsed = parseSseFrame(frame);
        if (!parsed) return;

        const { event, data } = parsed;

        switch (event) {
            case "meta":
                handlers.onMeta?.(data);
                break;
            case "title":
                handlers.onTitle?.(data);
                break;
            case "token":
                handlers.onToken?.(data?.content ?? "", data);
                break;
            case "tool":
                handlers.onTool?.(data);
                break;
            case "sources":
                handlers.onSources?.(data?.sources ?? [], data);
                break;
            case "followups":
                handlers.onFollowups?.(data?.followups ?? [], data);
                break;
            case "done":
                finished = true;
                handlers.onDone?.(data);
                break;
            case "error":
                throw new Error(data?.message || "Streaming failed");
            default:
                handlers.onEvent?.(event, data);
                break;
        }
    };

    for (;;) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
            if (finished) break;
            handleFrame(frame);
        }
    }

    buffer += decoder.decode();
    if (!finished && buffer.trim()) handleFrame(buffer);

    return { finished };
}
