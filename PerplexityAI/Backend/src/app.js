import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import authRouter from "./routes/auth.routes.js";
import chatRouter from "./routes/chat.routes.js";
import modelsRouter from "./routes/models.routes.js";
import { apiNotFoundHandler, errorHandler } from "./middleware/error.middleware.js";

const app = express();

// __dirname equivalent for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === "production";
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const distDir = path.resolve(__dirname, "../../Frontend/dist");

app.disable("x-powered-by");
// Required so rate limiting reads the real client IP behind a proxy.
app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(compression());
app.use(
    cors({
        origin: clientUrl,
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
}

app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true, message: "OI API is running" });
});

app.use("/api/auth", authRouter);
app.use("/api/chats", chatRouter);
app.use("/api/models", modelsRouter);

// In production the API also serves the built frontend.
if (isProduction) {
    app.use(express.static(distDir, { maxAge: "1h" }));

    app.get("/{*splat}", (req, res, next) => {
        if (req.path.startsWith("/api")) return next();
        if (!req.accepts("html")) return next();
        res.sendFile(path.join(distDir, "index.html"));
    });
}

// Unknown API routes always answer with JSON.
app.use("/api", apiNotFoundHandler);

app.use(errorHandler);

export default app;
