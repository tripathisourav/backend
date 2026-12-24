// Har API error ek hi shape me jaye isliye ApiError use karte hain.
// Central error middleware isi ko pakad kar { success:false, error:{ code, message } } bhejta hai.

class ApiError extends Error {
    constructor(statusCode, code, message, fields) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.code = code;
        this.fields = fields; // form ke per-field errors (optional)
    }

    static badRequest(message = 'Invalid request', fields) {
        return new ApiError(400, 'BAD_REQUEST', message, fields);
    }

    static validation(message = 'Invalid request data', fields) {
        return new ApiError(400, 'VALIDATION_ERROR', message, fields);
    }

    static unauthorized(message = 'You are not authorized') {
        return new ApiError(401, 'UNAUTHORIZED', message);
    }

    static forbidden(message = 'You are not allowed to do this') {
        return new ApiError(403, 'FORBIDDEN', message);
    }

    static notFound(message = 'Resource not found') {
        return new ApiError(404, 'NOT_FOUND', message);
    }

    static conflict(message = 'Resource already exists', fields) {
        return new ApiError(409, 'CONFLICT', message, fields);
    }

    static payloadTooLarge(message = 'File is too large') {
        return new ApiError(413, 'PAYLOAD_TOO_LARGE', message);
    }

    static badGateway(message = 'Upstream service failed') {
        return new ApiError(502, 'BAD_GATEWAY', message);
    }

    static internal(message = 'Something went wrong on our side') {
        return new ApiError(500, 'INTERNAL_ERROR', message);
    }
}

module.exports = { ApiError };
