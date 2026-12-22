export class ApiError extends Error {
    constructor(statusCode, message, err = null) {
        super(message);
        this.name = "ApiError";
        this.statusCode = statusCode;
        this.err = err;
        Error.captureStackTrace?.(this, ApiError);
    }

    static badRequest(message = "Bad request", err = null) {
        return new ApiError(400, message, err);
    }

    static unauthorized(message = "Unauthorized", err = null) {
        return new ApiError(401, message, err);
    }

    static forbidden(message = "Forbidden", err = null) {
        return new ApiError(403, message, err);
    }

    static notFound(message = "Not found", err = null) {
        return new ApiError(404, message, err);
    }

    static conflict(message = "Conflict", err = null) {
        return new ApiError(409, message, err);
    }
}

export default ApiError;
