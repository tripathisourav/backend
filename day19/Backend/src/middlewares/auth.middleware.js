const jwt = require('jsonwebtoken');
const { ApiError } = require('../common/ApiError');
const { AUTH_COOKIE_NAME } = require('../utils/cookies');
const sessionModel = require('../models/session.model');

// Protected routes ke liye: cookie ka JWT verify karke req.user set karta hai.
// Token sirf id carry karta hai, isliye username jaise stale fields token se trust nahi karte.

async function identifyUser(req, res, next) {
    const token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token) {
        return next(ApiError.unauthorized('Please log in to continue'));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (
            !decoded
            || typeof decoded.id !== 'string'
            || typeof decoded.sid !== 'string'
        ) {
            return next(ApiError.unauthorized('Your session is invalid, please log in again'));
        }

        const sessionExists = await sessionModel.exists({
            _id: decoded.sid,
            user: decoded.id,
            expiresAt: { $gt: new Date() },
        });

        if (!sessionExists) {
            return next(ApiError.unauthorized('Your session has been revoked, please log in again'));
        }

        req.user = { id: decoded.id };
        return next();
    } catch {
        return next(ApiError.unauthorized('Your session has expired, please log in again'));
    }
}

module.exports = { identifyUser };
