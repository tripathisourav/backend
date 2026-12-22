const DEFAULT_TTL_MS = 10 * 60 * 1000;

const store = new Map();

export function cacheGet(key) {
    const entry = store.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt) {
        store.delete(key);
        return undefined;
    }

    return entry.value;
}

export function cacheSet(key, value, ttlMs = DEFAULT_TTL_MS) {
    store.set(key, { value, expiresAt: Date.now() + ttlMs });
    return value;
}

export function cacheClear() {
    store.clear();
}
