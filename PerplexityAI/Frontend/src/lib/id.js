/**
 * Client-side id factory for optimistic (not yet persisted) entities.
 * A module counter keeps ids stable across renders without touching `Date.now`.
 */
let counter = 0;

export function createTempId(scope = "id") {
    counter += 1;
    return `temp-${scope}-${counter}`;
}

/** Optimistic chat ids (awaiting the server-assigned id). */
export function isTempId(id) {
    return typeof id === "string" && id.startsWith("temp-");
}
