import { ApiError } from "../utils/ApiError.js";

/** JSON 404 for unknown /api routes. */
export function apiNotFoundHandler(req, res) {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
        err: "Not Found",
    });
}

/** Central error handler — always answers with { success, message, err }. */
export function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    let statusCode = error.statusCode || error.status || 500;
    let message = error.message || "Internal server error";
    let err = error.err ?? null;

    if (error.name === "CastError") {
        statusCode = 400;
        message = "Invalid identifier";
        err = "CastError";
    }

    if (error.code === 11000) {
        statusCode = 409;
        message = "A record with those details already exists";
        err = "DuplicateKey";
    }

    if (error.name === "ValidationError") {
        statusCode = 400;
        err = Object.keys(error.errors ?? {}).join(", ") || "ValidationError";
    }

    if (statusCode >= 500 && process.env.NODE_ENV !== "production") {
        console.error(error);
        err = err || error.stack;
    }

    res.status(statusCode).json({
        success: false,
        message,
        err,
    });
}

export { ApiError };
