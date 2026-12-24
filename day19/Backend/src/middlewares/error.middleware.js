const mongoose = require('mongoose');
const multer = require('multer');
const { ApiError } = require('../common/ApiError');

// Unknown route ke liye 404 (sab routes ke baad lagta hai).
function notFoundHandler(req, res, next) {
    // req.originalUrl me query string bhi ho sakti hai, isliye req.path use karte hain
    next(ApiError.notFound(`Route ${req.method} ${req.path} not found`));
}

// Library errors ko hamare ApiError shape me convert karta hai.
function toApiError(err) {
    if (err instanceof ApiError) return err;

    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return ApiError.payloadTooLarge('Image must be 10 MB or smaller');
        }
        if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
            return ApiError.badRequest('Only one image can be uploaded per post', { Img: 'Only one image is allowed' });
        }
        return ApiError.badRequest('Upload failed, please try again');
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const fields = {};
        for (const [field, fieldError] of Object.entries(err.errors)) {
            fields[field] = fieldError.message;
        }
        return ApiError.validation('Please fix the highlighted fields', fields);
    }

    if (err instanceof mongoose.Error.CastError) {
        return ApiError.validation('Invalid request data', { [err.path]: `Invalid ${err.path}` });
    }

    // Unique index violation (race condition me duplicate create hone par)
    if (err?.code === 11000) {
        const pattern = err.keyPattern || {};

        if (pattern.username || pattern.email) {
            const fields = {};
            if (pattern.username) fields.username = 'This username is already taken';
            if (pattern.email) fields.email = 'An account already exists with this email';
            return ApiError.conflict('An account with these details already exists', fields);
        }
        if (pattern.follower || pattern.following) {
            return ApiError.conflict('Follow request already exists');
        }
        if (pattern.post) {
            return ApiError.conflict('You already liked this post');
        }
        return ApiError.conflict('This record already exists');
    }

    // express.json() ki errors
    if (err?.type === 'entity.too.large') {
        return ApiError.payloadTooLarge('Request body is too large');
    }
    if (err?.type === 'entity.parse.failed') {
        return ApiError.badRequest('Request body is not valid JSON');
    }

    return null;
}

// Central error handler: sabse last middleware. Unexpected errors log hote hain,
// client ko sirf generic message jata hai (stack/secret leak nahi hota).
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
    const apiError = toApiError(err);

    if (!apiError) {
        console.error('Unhandled error:', err);
    }

    const resolved = apiError || ApiError.internal();
    const body = {
        success: false,
        error: {
            code: resolved.code,
            message: resolved.message,
        },
    };

    if (resolved.fields && Object.keys(resolved.fields).length > 0) {
        body.error.fields = resolved.fields;
    }

    res.status(resolved.statusCode).json(body);
}

module.exports = { notFoundHandler, errorHandler };
