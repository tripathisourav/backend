import { useCallback, useRef, useState } from "react";
import { API_URL } from "../../../lib/api";
import { consumeSseStream } from "../../../lib/sse";

const STREAM_URL = `${API_URL}/api/chats/message/stream`;

/** Buffer tokens and flush to onToken callback at ~20fps (via rAF) to avoid Redux storms. */
function createTokenBatcher(onToken) {
    let buffer = "";
    let rafId = null;
    let closed = false;

    const flush = () => {
        rafId = null;
        if (buffer.length > 0) {
            const chunk = buffer;
            buffer = "";
            onToken?.(chunk);
        }
    };

    const scheduleFlush = () => {
        if (closed || rafId !== null) return;
        rafId = requestAnimationFrame(() => {
            rafId = null;
            flush();
            // Re-schedule if more tokens arrived during flush
            if (buffer.length > 0 && !closed) {
                scheduleFlush();
            }
        });
    };

    return {
        push(chunk) {
            if (closed) return;
            buffer += chunk;
            scheduleFlush();
        },
        flush() {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            flush();
        },
        close() {
            closed = true;
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            flush();
        },
    };
}

/**
 * Reads the `/api/chats/message/stream` SSE endpoint (fetch + TextDecoder) and
 * reports every event through callbacks. Returns an abort handle synchronously.
 * Tokens are batched via rAF to avoid per-token Redux dispatches.
 */
export function useStreamingChat() {
    const [isStreaming, setIsStreaming] = useState(false);
    const controllerRef = useRef(null);

    const send = useCallback((options) => {
        const {
            message,
            chatId = null,
            onMeta,
            onTitle,
            onToken,
            onTool,
            onSources,
            onFollowups,
            onDone,
            onAbort,
            onError,
            onUnauthorized,
        } = options ?? {};

        const controller = new AbortController();
        controllerRef.current = controller;
        setIsStreaming(true);

        // Create batcher for onToken
        const batcher = createTokenBatcher(onToken);

        const run = async () => {
            try {
                const response = await fetch(STREAM_URL, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "text/event-stream",
                    },
                    body: JSON.stringify({ message, ...(chatId ? { chatId } : {}), model: options.model }),
                    signal: controller.signal,
                });

                if (!response.ok) {
                    // Handle 401 Unauthorized — trigger logout
                    if (response.status === 401) {
                        onUnauthorized?.();
                        return;
                    }
                    let detail = `Request failed (${response.status})`;
                    try {
                        const payload = await response.json();
                        detail = payload?.message || detail;
                    } catch {
                        // Non-JSON error body — keep the status message.
                    }
                    throw new Error(detail);
                }

                const { finished } = await consumeSseStream(response, {
                    onMeta,
                    onTitle,
                    // Batch tokens instead of calling onToken directly
                    onToken: (chunk) => batcher.push(chunk),
                    onTool,
                    onSources,
                    onFollowups,
                    onDone: (data) => {
                        batcher.close();
                        onDone?.(data);
                    },
                });

                // The socket closed without a `done` frame — finalize what we have.
                if (!finished) {
                    batcher.close();
                    onDone?.({ incomplete: true });
                }
            } catch (error) {
                batcher.close();
                if (error?.name === "AbortError") {
                    onAbort?.();
                } else {
                    onError?.(error instanceof Error ? error : new Error(String(error)));
                }
            } finally {
                controllerRef.current = null;
                setIsStreaming(false);
            }
        };

        run();

        return {
            abort: () => controller.abort(),
        };
    }, []);

    const stop = useCallback(() => {
        controllerRef.current?.abort();
    }, []);

    return { send, stop, isStreaming };
}

export default useStreamingChat;
