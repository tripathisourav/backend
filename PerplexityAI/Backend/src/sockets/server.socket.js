import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io = null;

function readTokenFromHandshake(socket) {
    const rawCookie = socket.handshake?.headers?.cookie || "";
    const match = rawCookie
        .split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith("token="));

    return match ? decodeURIComponent(match.slice("token=".length)) : null;
}

export function initSocket(httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || "http://localhost:5173",
            credentials: true,
        },
    });

    io.use((socket, next) => {
        const token = readTokenFromHandshake(socket);
        if (!token) return next(new Error("Unauthorized"));

        try {
            socket.user = jwt.verify(token, process.env.JWT_SECRET);
            next();
        } catch {
            next(new Error("Unauthorized"));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.user?.userId;
        if (!userId) {
            socket.disconnect(true);
            return;
        }

        socket.join(`user:${userId}`);
        console.log(`Socket connected: user ${userId} (${socket.id})`);
        socket.emit("connected", { userId });

        socket.on("disconnect", (reason) => {
            console.log(`Socket disconnected: user ${userId} (${reason})`);
        });
    });

    return io;
}

export function getIO() {
    if (!io) throw new Error("Socket.io not initialized");
    return io;
}

/** Emits an event to every socket of a single user. */
export function emitToUser(userId, event, payload) {
    if (!io || !userId) return;
    io.to(`user:${userId}`).emit(event, payload);
}
