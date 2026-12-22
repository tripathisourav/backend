/** Serializes a single Server-Sent Event frame. */
export function formatSse(event, data = {}) {
    return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

/** Creates an `emit(event, data)` writer bound to an Express response. */
export function createSseWriter(res) {
    return function emit(event, data = {}) {
        if (res.writableEnded) return;
        res.write(formatSse(event, data));
        res.flush?.();
    };
}
