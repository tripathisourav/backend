/** Parses the JSON string produced by the internet tool. */
export function parseToolPayload(text) {
    if (typeof text !== "string" || !text.trim()) return null;

    try {
        const data = JSON.parse(text);
        if (data && Array.isArray(data.results)) return data;
        return null;
    } catch {
        return null;
    }
}

export function getHostname(url = "") {
    try {
        return new URL(url).hostname;
    } catch {
        return "";
    }
}

/** Maps Tavily results to the persisted `sources` schema. */
export function toSources(payload) {
    const results = Array.isArray(payload?.results) ? payload.results : [];
    const seen = new Set();

    return results
        .filter((result) => {
            if (!result?.url || seen.has(result.url)) return false;
            seen.add(result.url);
            return true;
        })
        .map((result) => {
            const hostname = getHostname(result.url);
            return {
                title: result.title || hostname || "Source",
                url: result.url,
                snippet: String(result.content ?? "").slice(0, 300),
                favicon: hostname
                    ? `https://www.google.com/s2/favicons?domain=${hostname}`
                    : "",
            };
        });
}

/** Merges two source arrays, keeping the first occurrence of each URL. */
export function mergeSources(existing = [], incoming = []) {
    const seen = new Set(existing.map((source) => source.url));
    const merged = [...existing];

    for (const source of incoming) {
        if (!source?.url || seen.has(source.url)) continue;
        seen.add(source.url);
        merged.push(source);
    }

    return merged;
}
