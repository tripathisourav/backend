// controllers/auth.controller.js
// 1. registerController -> naya user banao aur cookie me JWT set karo
// 2. loginController    -> email ya username se login karo
// 3. getMeController    -> logged in user ka data (frontend refresh par session restore karta hai)
// 4. refreshController  -> rotating refresh token se naya access + refresh token banao
// 5. logoutController   -> current session delete karo, cookies clear karo
// 6. logoutAllController-> saare sessions delete karo, cookies clear karo

const userModel = require('../models/user.model');
const sessionModel = require('../models/session.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { randomBytes } = require('node:crypto');
const { ApiError } = require('../common/ApiError');
const { asyncHandler } = require('../common/asyncHandler');
const { sendSuccess } = require('../common/response');
const {
    setAuthCookie,
    setRefreshCookie,
    clearAllAuthCookies,
} = require('../utils/cookies');

const BCRYPT_ROUNDS = 12;
const ACCESS_TOKEN_TTL = '1d';   // 1 day
const REFRESH_TOKEN_TTL = '30d'; // 30 days

// Sirf wahi fields bhejo jo client ko chahiye. password/hash kabhi response me nahi jata.
function toSelfUser(user) {
    return {
        _id: user._id,
        username: user.username,
        email: user.email,
        name: user.name ?? '',
        bio: user.bio ?? '',
        avatar: user.avatar,
        isPrivate: user.isPrivate,
        isVerified: user.isVerified,
        counters: user.counters,
        settings: user.settings,
    };
}

function signAccessToken(user, sessionId) {
    return jwt.sign(
        {
            id: String(user._id),
            username: user.username,
            sid: String(sessionId),
        },
        process.env.JWT_SECRET,
        { expiresIn: ACCESS_TOKEN_TTL }
    );
}

function signRefreshToken(user, sessionId) {
    return jwt.sign(
        {
            id: String(user._id),
            sid: String(sessionId), // Session ID for rotation tracking
        },
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        {
            expiresIn: REFRESH_TOKEN_TTL,
            jwtid: randomBytes(16).toString('hex'),
        }
    );
}

async function createSession(userId, userAgent, ip) {
    const sessionId = new mongoose.Types.ObjectId();
    const refreshToken = signRefreshToken({ _id: userId }, sessionId);
    const refreshTokenHash = await bcrypt.hash(refreshToken, BCRYPT_ROUNDS);

    const session = await sessionModel.create({
        _id: sessionId,
        user: userId,
        refreshTokenHash,
        userAgent: userAgent || '',
        ip: ip || '',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    return { session, refreshToken };
}

const mongoose = require('mongoose');

const registerController = asyncHandler(async (req, res) => {
    const { username, email, password, bio } = req.validated.body;

    const existingUser = await userModel
        .findOne({ $or: [{ username }, { email }] })
        .select('username email')
        .lean();

    if (existingUser) {
        const fields = existingUser.username === username
            ? { username: 'This username is already taken' }
            : { email: 'An account already exists with this email' };

        throw ApiError.conflict('An account with these details already exists', fields);
    }

    const user = await userModel.create({
        username,
        email,
        bio,
        password: await bcrypt.hash(password, BCRYPT_ROUNDS),
    });

    // Create session and set both cookies
    const { session, refreshToken } = await createSession(
        user._id,
        req.get('user-agent'),
        req.ip
    );

    setAuthCookie(res, signAccessToken(user, session._id));
    setRefreshCookie(res, refreshToken);

    sendSuccess(res, { user: toSelfUser(user) }, 201);
});

const loginController = asyncHandler(async (req, res) => {
    const { identifier, email, username, password } = req.validated.body;

    const loginId = (identifier || email || username).trim();
    const isEmail = loginId.includes('@');

    const user = await userModel
        .findOne(isEmail ? { email: loginId.toLowerCase() } : { username: loginId.toLowerCase() })
        .select('+password');

    if (!user) {
        throw ApiError.unauthorized('Invalid email/username or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw ApiError.unauthorized('Invalid email/username or password');
    }

    // Create new session (rotating refresh token)
    const { session, refreshToken } = await createSession(
        user._id,
        req.get('user-agent'),
        req.ip
    );

    setAuthCookie(res, signAccessToken(user, session._id));
    setRefreshCookie(res, refreshToken);

    sendSuccess(res, { user: toSelfUser(user) });
});

const getMeController = asyncHandler(async (req, res) => {
    const user = await userModel.findById(req.user.id).lean();

    if (!user) {
        throw ApiError.unauthorized('Your session is no longer valid, please log in again');
    }

    sendSuccess(res, { user: toSelfUser(user) });
});

// POST /api/auth/refresh - Rotating refresh token
const refreshController = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
        throw ApiError.unauthorized('No refresh token, please log in again');
    }

    let decoded;
    try {
        decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    } catch {
        throw ApiError.unauthorized('Refresh token expired, please log in again');
    }

    const { id: userId, sid: sessionId } = decoded;

    // Find session and verify refresh token hash
    const session = await sessionModel.findById(sessionId);
    if (!session) {
        throw ApiError.unauthorized('Session not found, please log in again');
    }

    const isTokenValid = await bcrypt.compare(refreshToken, session.refreshTokenHash);
    if (!isTokenValid) {
        // Token reuse detected - delete all user sessions (security measure)
        await sessionModel.deleteMany({ user: userId });
        throw ApiError.unauthorized('Invalid refresh token, please log in again');
    }

    // Get user
    const user = await userModel.findById(userId).lean();
    if (!user) {
        await sessionModel.deleteMany({ user: userId });
        throw ApiError.unauthorized('User not found, please log in again');
    }

    // ROTATE: Create new refresh token, invalidate old one
    const newRefreshToken = signRefreshToken(user, session._id);
    const newRefreshTokenHash = await bcrypt.hash(newRefreshToken, BCRYPT_ROUNDS);

    session.refreshTokenHash = newRefreshTokenHash;
    session.lastUsedAt = new Date();
    await session.save();

    // Set new cookies
    setAuthCookie(res, signAccessToken(user, session._id));
    setRefreshCookie(res, newRefreshToken);

    sendSuccess(res, { user: toSelfUser(user) });
});

// POST /api/auth/logout - Delete current session
const logoutController = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
        try {
            const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
            await sessionModel.findByIdAndDelete(decoded.sid);
        } catch {
            // Token invalid/expired - ignore, just clear cookies
        }
    }

    clearAllAuthCookies(res);
    sendSuccess(res, { message: 'Logged out successfully' });
});

// POST /api/auth/logout-all - Delete all sessions
const logoutAllController = asyncHandler(async (req, res) => {
    await sessionModel.deleteMany({ user: req.user.id });
    clearAllAuthCookies(res);
    sendSuccess(res, { message: 'Logged out from all devices' });
});

module.exports = {
    registerController,
    loginController,
    getMeController,
    refreshController,
    logoutController,
    logoutAllController,
};