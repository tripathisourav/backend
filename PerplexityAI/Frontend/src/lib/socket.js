import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? undefined;

let socket = null;

/** Creates (or reuses) the authenticated Socket.IO connection. */
export function initializeSocketConnection() {
    if (socket) return socket;

    socket = io(SOCKET_URL, {
        withCredentials: true,
        autoConnect: true,
        reconnectionAttempts: 5,
    });

    socket.on("connect", () => {
        console.info("[Oi] socket connected", socket.id);
    });

    socket.on("connect_error", (error) => {
        console.warn("[Oi] socket connection error:", error.message);
    });

    return socket;
}

export function getSocket() {
    return socket;
}

export function disconnectSocket() {
    if (!socket) return;
    socket.disconnect();
    socket = null;
}
