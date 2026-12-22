import env from "./src/config/env.js";
import http from "http";
import app from "./src/app.js";
import connectToDB from "./src/config/database.js";
import { initSocket } from "./src/sockets/server.socket.js";

const httpServer = http.createServer(app);
initSocket(httpServer);

async function start() {
    await connectToDB();

    httpServer.listen(env.PORT, () => {
        console.log(`Oi API running on ${env.SERVER_URL} (port ${env.PORT})`);
    });
}

start().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});

