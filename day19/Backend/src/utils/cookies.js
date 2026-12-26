// Auth cookie ke options ek hi jagah rakhte hain taki register/login/logout same flags lagayein.

const AUTH_COOKIE_NAME = 'token';           // Short-lived access token (1 day)
const REFRESH_COOKIE_NAME = 'refreshToken'; // Rotating refresh token (30 days)

const AUTH_COOKIE_MAX_AGE_MS = 24 * 60 * 60 * 1000;      // 1 day
const REFRESH_COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function getAuthCookieOptions() {
    return {
        httpOnly: true,                 // JS se cookie read nahi ho sakti -> XSS me token leak nahi hota
        // sameSite=None; Secure chahiye cross-site deployments (Vercel + Render) ke liye,
        // lekin development me Lax rahega. Production environment variable se control kar sakte hain.
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        secure: process.env.NODE_ENV === 'production', // Production me sirf HTTPS par bhejo
        path: '/',
        maxAge: AUTH_COOKIE_MAX_AGE_MS,
    };
}

function getRefreshCookieOptions() {
    return {
        httpOnly: true,
        // sameSite=None; Secure chahiye cross-site deployments ke liye
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/api', // Shared by legacy and versioned API auth routes for refresh and logout
        maxAge: REFRESH_COOKIE_MAX_AGE_MS,
    };
}

function setAuthCookie(res, token) {
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
}

function setRefreshCookie(res, token) {
    res.cookie(REFRESH_COOKIE_NAME, token, getRefreshCookieOptions());
}

function clearAuthCookie(res) {
    const { maxAge, ...clearOptions } = getAuthCookieOptions();
    res.clearCookie(AUTH_COOKIE_NAME, clearOptions);
}

function clearRefreshCookie(res) {
    const { maxAge, ...clearOptions } = getRefreshCookieOptions();
    res.clearCookie(REFRESH_COOKIE_NAME, clearOptions);
}

function clearAllAuthCookies(res) {
    clearAuthCookie(res);
    clearRefreshCookie(res);
}

module.exports = {
    AUTH_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    AUTH_COOKIE_MAX_AGE_MS,
    REFRESH_COOKIE_MAX_AGE_MS,
    setAuthCookie,
    setRefreshCookie,
    clearAuthCookie,
    clearRefreshCookie,
    clearAllAuthCookies,
};