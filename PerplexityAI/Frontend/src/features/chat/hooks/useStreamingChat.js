import { useCallback, useRef, useState } from "react";
import { API_URL } from "../../../lib/api";
import { consumeSseStream } from "../../../lib/sse";

const STREAM_URL = `${API_URL}/api/chats/message/stream`;

/**
 * Reads the `/api/chats/message/stream` SSE endpoint (fetch + TextDecoder) and
 * reports every event through callbacks. Returns an abort handle synchronously.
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
        } = options ?? {};

        const controller = new AbortController();
        controllerRef.current = controller;
        setIsStreaming(true);

        const run = async () => {
            try {
                const response = await fetch(STREAM_URL, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "text/event-stream",
                    },
                    body: JSON.stringify({ message, chatId }),
                    signal: controller.signal,
                });

                if (!response.ok) {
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
                    onToken,
                    onTool,
                    onSources,
                    onFollowups,
                    onDone,
                });

                // The socket closed without a `done` frame — finalize what we have.
                if (!finished) onDone?.({ incomplete: true });
            } catch (error) {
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
