const DEFAULT_TTL_MS = 10 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

const store = new Map();
let cleanupTimer = null;

function startCleanupTimer() {
    if (cleanupTimer) return;
    cleanupTimer = setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of store.entries()) {
            if (now > entry.expiresAt) {
                store.delete(key);
            }
        }
    }, CLEANUP_INTERVAL_MS);
    // Don't prevent process exit
    cleanupTimer.unref?.();
}

export function cacheGet(key) {
    startCleanupTimer();
    const entry = store.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt) {
        store.delete(key);
        return undefined;
    }

    return entry.value;
}

export function cacheSet(key, value, ttlMs = DEFAULT_TTL_MS) {
    startCleanupTimer();
    store.set(key, { value, expiresAt: Date.now() + ttlMs });
    return value;
}

export function cacheClear() {
    store.clear();
}
